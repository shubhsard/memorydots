import type { DotId, EngineConfig, GameState } from "@memorydots/engine";
import { BOT_ADD_PAUSE_MS, BOT_DEFAULT_GAP_MS, BOT_MAX_GAP_MS, BOT_MIN_GAP_MS } from "./config";

// The bot's brain. Pure: no timers, no engine calls, no UI. It only answers two questions:
// which dot to tap next, and how long to wait before tapping it (pacing).

/** Returns a number in [0, 1), like Math.random. Injected so tests can be deterministic. */
export type Random = () => number;

// Clamps a random value into [0, 1) so a misbehaving source can never index out of range.
const unit = (random: Random): number => Math.min(Math.max(random(), 0), 1 - Number.EPSILON);

/**
 * The dot the bot taps next, or null when it is not the bot's move (someone else's turn, or the
 * round has ended). The bot never forgets: in the replay phase it reads the next dot straight from
 * the sequence. In the add phase it picks a random dot that is not in the sequence yet.
 * Spec: "The bot picks each new dot at random from the remaining dots."
 */
export function botNextTap(
    config: EngineConfig,
    state: GameState,
    botPlayer: number,
    random: Random
): DotId | null {
    if (state.phase === "ended" || state.activePlayer !== botPlayer) return null;

    if (state.phase === "replay") return state.sequence[state.replayIndex] ?? null;

    const dotCount = config.levels[state.levelIndex].dotCount;
    const used = new Set<DotId>(state.sequence);
    const free: DotId[] = [];
    for (let dot = 0; dot < dotCount; dot++) {
        if (!used.has(dot)) free.push(dot);
    }
    if (free.length === 0) return null;

    return free[Math.floor(unit(random) * free.length)] ?? null;
}

/**
 * The pace of a player's replay: the median gap between their replay taps, kept within the bot's
 * limits. `tapTimes` are the times (ms) of their correct replay taps in one turn, oldest first.
 * The median, not the raw gaps, so one long hesitation does not make the bot look like it is
 * struggling too. Returns null when there are fewer than two taps, since there is no gap to measure.
 * The wait before their first tap is not a gap: it includes the time they took to start.
 */
export function replayRhythmMs(tapTimes: number[]): number | null {
    if (tapTimes.length < 2) return null;
    const gaps: number[] = [];
    for (let i = 1; i < tapTimes.length; i++) gaps.push(tapTimes[i] - tapTimes[i - 1]);
    gaps.sort((a, b) => a - b);
    const middle = Math.floor(gaps.length / 2);
    const median = gaps.length % 2 === 1 ? gaps[middle] : (gaps[middle - 1] + gaps[middle]) / 2;
    return Math.min(BOT_MAX_GAP_MS, Math.max(BOT_MIN_GAP_MS, Math.round(median)));
}

/**
 * How long the bot waits before its next tap. Replaying: the player's pace (or the default when it
 * has none yet). Adding its new dot: a fixed, longer pause.
 */
export function botTapDelayMs(state: GameState, rhythmMs: number | null): number {
    return state.phase === "add" ? BOT_ADD_PAUSE_MS : (rhythmMs ?? BOT_DEFAULT_GAP_MS);
}