import { describe, expect, test } from "vitest";
import { applyEvent, createGame } from "@memorydots/engine";
import type { EngineConfig, GameEvent, GameState } from "@memorydots/engine";
import { botNextTap, botTapDelayMs, replayRhythmMs } from "./bot";
import { BOT_ADD_PAUSE_MS, BOT_DEFAULT_GAP_MS, BOT_MAX_GAP_MS, BOT_MIN_GAP_MS, LOCAL_CONFIG } from "./config";
import type { Random } from "./bot";

const small: EngineConfig = {
    levels: [{ levelNumber: 1, levelType: "grid", dotCount: 4 }],
    playerCount: 2,
    idleMs: 10_000,
    countdownMs: 10_000,
};

const tap = (player: number, dot: number): GameEvent => ({ type: "tap", player, dot });

// Plays events through the real engine, like the other test helpers in this folder.
function play(config: EngineConfig, events: GameEvent[]): GameState {
    let state = createGame(config);
    for (const event of events) state = applyEvent(config, state, event).state;
    return state;
}

// A small deterministic random source (mulberry32), so a "random" game can be repeated exactly.
function seeded(seed: number): Random {
    let a = seed;
    return () => {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

const neverCalled: Random = () => {
    throw new Error("random must not be used here");
};

describe("botNextTap", () => {
    test("does nothing when it is not the bot's turn", () => {
        const state = createGame(LOCAL_CONFIG); // player 0 starts
        expect(botNextTap(LOCAL_CONFIG, state, 1, () => 0)).toBeNull();
    });

    test("does nothing once the round has ended", () => {
        const state = play(LOCAL_CONFIG, [tap(0, 3), tap(1, 9)]); // wrong tap by player 1
        expect(state.phase).toBe("ended");
        expect(botNextTap(LOCAL_CONFIG, state, 1, () => 0)).toBeNull();
        expect(botNextTap(LOCAL_CONFIG, state, 0, () => 0)).toBeNull();
    });

    test("add phase: picks only dots that are not in the sequence", () => {
        const state = createGame(LOCAL_CONFIG, 1); // the bot starts and adds the first dot
        expect(botNextTap(LOCAL_CONFIG, state, 1, () => 0)).toBe(0);
        expect(botNextTap(LOCAL_CONFIG, state, 1, () => 0.999)).toBe(24);

        const after = play(LOCAL_CONFIG, [tap(0, 0), tap(1, 0)]); // sequence [0]; the bot adds next
        expect(after.phase).toBe("add");
        expect(botNextTap(LOCAL_CONFIG, after, 1, () => 0)).toBe(1); // 0 is used, so lowest free is 1
        expect(botNextTap(LOCAL_CONFIG, after, 1, () => 0.999)).toBe(24);
    });

    test("add phase: every free dot can be chosen, and no used dot ever is", () => {
        const state = play(LOCAL_CONFIG, [tap(0, 5), tap(1, 5)]);
        const used = new Set(state.sequence);
        const free = Array.from({ length: 25 }, (_, d) => d).filter((d) => !used.has(d));
        const picked = new Set<number>();
        for (let i = 0; i < free.length; i++) {
            // Spread the random value evenly across [0, 1): one sample per free dot.
            const dot = botNextTap(LOCAL_CONFIG, state, 1, () => (i + 0.5) / free.length);
            expect(dot).not.toBeNull();
            expect(used.has(dot as number)).toBe(false);
            picked.add(dot as number);
        }
        expect(picked).toEqual(new Set(free));
    });

    test("add phase: with one dot left, it picks that dot", () => {
        // 4 dots. Player 0 adds 0; player 1 replays it and adds 1; player 0 replays both and adds 2;
        // player 1 replays all three and must now add the only dot left, 3.
        const state = play(small, [
            tap(0, 0),
            tap(1, 0), tap(1, 1),
            tap(0, 0), tap(0, 1), tap(0, 2),
            tap(1, 0), tap(1, 1), tap(1, 2),
        ]);
        expect(state.phase).toBe("add");
        expect(state.activePlayer).toBe(1);
        expect(botNextTap(small, state, 1, () => 0)).toBe(3);
        expect(botNextTap(small, state, 1, () => 0.999)).toBe(3);
    });

    test("replay phase: taps the sequence in order and never uses randomness", () => {
        let state = play(LOCAL_CONFIG, [tap(0, 7), tap(1, 7), tap(1, 2), tap(0, 7), tap(0, 2), tap(0, 20)]);
        // Sequence is [7, 2, 20]; player 1 is replaying it.
        expect(state.phase).toBe("replay");
        expect(state.activePlayer).toBe(1);
        for (const expected of [7, 2, 20]) {
            const dot = botNextTap(LOCAL_CONFIG, state, 1, neverCalled);
            expect(dot).toBe(expected);
            state = applyEvent(LOCAL_CONFIG, state, tap(1, dot as number)).state;
        }
        expect(state.phase).toBe("add"); // the whole sequence replayed: now it adds
    });

    test("works for either player index", () => {
        const state = createGame(LOCAL_CONFIG, 0);
        expect(botNextTap(LOCAL_CONFIG, state, 0, () => 0)).toBe(0);
        expect(botNextTap(LOCAL_CONFIG, state, 1, () => 0)).toBeNull();
    });

    test("a random source outside [0, 1) can never pick outside the free dots", () => {
        const state = createGame(LOCAL_CONFIG, 1);
        expect(botNextTap(LOCAL_CONFIG, state, 1, () => 1)).toBe(24);
        expect(botNextTap(LOCAL_CONFIG, state, 1, () => 5)).toBe(24);
        expect(botNextTap(LOCAL_CONFIG, state, 1, () => -3)).toBe(0);
    });

    test("never forgets: two bots play a whole round to Perfect Recall without a rejected move", () => {
        for (let seed = 1; seed <= 50; seed++) {
            const random = seeded(seed);
            let state = createGame(LOCAL_CONFIG, seed % 2);
            let steps = 0;
            while (state.phase !== "ended") {
                const player = state.activePlayer;
                const dot = botNextTap(LOCAL_CONFIG, state, player, random);
                expect(dot).not.toBeNull();
                const { state: next, outcome } = applyEvent(LOCAL_CONFIG, state, tap(player, dot as number));
                expect(outcome.kind).not.toBe("rejected");
                state = next;
                steps++;
                expect(steps).toBeLessThan(2_000); // a 25-dot round is 25 adds plus 325 replay taps
            }
            expect(state.result).toEqual({ kind: "perfect_recall" });
            expect(state.sequence.length).toBe(25);
        }
    });
});

describe("replayRhythmMs", () => {
    test("needs at least two taps to have a gap", () => {
        expect(replayRhythmMs([])).toBeNull();
        expect(replayRhythmMs([5_000])).toBeNull();
    });

    test("is the gap between taps when it is steady", () => {
        expect(replayRhythmMs([0, 700, 1_400, 2_100])).toBe(700);
    });

    test("the median ignores one long hesitation", () => {
        // Gaps are 500, 5000, 500: the pause in the middle does not make the bot slow down.
        expect(replayRhythmMs([0, 500, 5_500, 6_000])).toBe(500);
    });

    test("with an even number of gaps it is the mean of the two middle ones", () => {
        expect(replayRhythmMs([0, 400, 1_200])).toBe(600); // gaps 400 and 800
    });

    test("never faster or slower than the bot's limits", () => {
        expect(replayRhythmMs([0, 50])).toBe(BOT_MIN_GAP_MS);
        expect(replayRhythmMs([0, 0])).toBe(BOT_MIN_GAP_MS);
        expect(replayRhythmMs([0, 9_000])).toBe(BOT_MAX_GAP_MS);
    });
});

describe("botTapDelayMs", () => {
    const replaying = play(LOCAL_CONFIG, [tap(0, 3)]); // player 1 is replaying
    const adding = play(LOCAL_CONFIG, [tap(0, 3), tap(1, 3)]); // player 1 now adds

    test("replaying: the player's pace, or the default when there is none yet", () => {
        expect(botTapDelayMs(replaying, 800)).toBe(800);
        expect(botTapDelayMs(replaying, null)).toBe(BOT_DEFAULT_GAP_MS);
    });

    test("adding: a fixed pause, whatever the player's pace", () => {
        expect(botTapDelayMs(adding, 800)).toBe(BOT_ADD_PAUSE_MS);
        expect(botTapDelayMs(adding, null)).toBe(BOT_ADD_PAUSE_MS);
    });

    test("the pause before adding is longer than any replay gap", () => {
        expect(BOT_ADD_PAUSE_MS).toBeGreaterThan(BOT_MAX_GAP_MS);
        expect(BOT_ADD_PAUSE_MS).toBeGreaterThan(BOT_DEFAULT_GAP_MS);
    });
});