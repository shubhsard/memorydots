import { describe, expect, test } from "vitest";
import type { EngineConfig, GameEvent } from "@memorydots/engine";
import { LOCAL_CONFIG } from "./config";
import { reachMessage } from "./reach";
import { snapshotAfter as run } from "./testSupport";

const tap = (player: number, dot: number): GameEvent => ({ type: "tap", player, dot });

const small: EngineConfig = {
    levels: [{ levelNumber: 1, levelType: "grid", dotCount: 4 }],
    playerCount: 2,
    idleMs: 10_000,
    countdownMs: 10_000,
};

describe("reachMessage", () => {
    test("is hidden while the round is live, so the sequence length is never revealed", () => {
        expect(reachMessage(run(LOCAL_CONFIG, []))).toBeNull();
        expect(reachMessage(run(LOCAL_CONFIG, [tap(0, 3), tap(1, 3)]))).toBeNull();
    });

    test("a wrong tap reports the sequence length at that moment", () => {
        // Player 0 adds 3, player 1 replays it and adds 5, player 0 taps 9 instead of 3.
        const s = run(LOCAL_CONFIG, [tap(0, 3), tap(1, 3), tap(1, 5), tap(0, 9)]);
        expect(s.state.phase).toBe("ended");
        expect(reachMessage(s)).toBe("Reached 2 of 25");
    });

    test("a stall counts the same way", () => {
        const s = run(LOCAL_CONFIG, [tap(0, 3), { type: "timeout", player: 1 }]);
        expect(reachMessage(s)).toBe("Reached 1 of 25");
    });

    test("ending before any dot was added reports zero", () => {
        const s = run(LOCAL_CONFIG, [{ type: "timeout", player: 0 }]);
        expect(reachMessage(s)).toBe("Reached 0 of 25");
    });

    test("Perfect Recall reaches every dot", () => {
        const s = run(small, [
            tap(0, 0),
            tap(1, 0), tap(1, 1),
            tap(0, 0), tap(0, 1), tap(0, 2),
            tap(1, 0), tap(1, 1), tap(1, 2), tap(1, 3),
            tap(0, 0), tap(0, 1), tap(0, 2), tap(0, 3),
        ]);
        expect(s.state.result).toEqual({ kind: "perfect_recall" });
        expect(reachMessage(s)).toBe("Reached 4 of 4");
    });
});