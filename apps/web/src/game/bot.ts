import type { DotId, EngineConfig, GameState } from "@memorydots/engine";
import { BOT_DELAY_BASE_MS, BOT_DELAY_JITTER_MS } from "./config";

// The bot's brain. Pure: no timers, no engine calls, no UI. It only answers two questions:
// which dot to tap next, and how long to wait before tapping it.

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

/** How long the bot waits before a tap: 1 s plus a random 0 to 2 s, so 1 to 3 s in total. */
export function botDelayMs(random: Random): number {
    return BOT_DELAY_BASE_MS + Math.round(unit(random) * BOT_DELAY_JITTER_MS);
}