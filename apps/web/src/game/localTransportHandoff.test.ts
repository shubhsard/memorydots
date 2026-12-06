import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import type { EngineConfig, GameEvent } from "@memorydots/engine";
import { handoffMs } from "./handoff";
import { LocalTransport } from "./localTransport";

const START = 1_000_000;

const config: EngineConfig = {
    levels: [{ levelNumber: 1, levelType: "grid", dotCount: 4 }],
    playerCount: 2,
    idleMs: 10_000,
    countdownMs: 10_000,
};

const tap = (player: number, dot: number): GameEvent => ({ type: "tap", player, dot });

describe("the length of the handoff", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(START);
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    test("a function sets it from the number of dots in the sequence", () => {
        const t = new LocalTransport(config, 0, (dots) => 500 + 100 * dots);

        t.send(tap(0, 2)); // one dot in the sequence
        expect(t.getSnapshot().handoff).toEqual({ fromPlayer: 0, dot: 2, endsAt: START + 600 });
        vi.advanceTimersByTime(599);
        expect(t.getSnapshot().handoff).not.toBeNull();
        vi.advanceTimersByTime(1);
        expect(t.getSnapshot().handoff).toBeNull();

        const now = START + 600;
        t.send(tap(1, 2)); // replays it
        t.send(tap(1, 0)); // adds a second dot
        expect(t.getSnapshot().handoff).toEqual({ fromPlayer: 1, dot: 0, endsAt: now + 700 });
        vi.advanceTimersByTime(699);
        expect(t.getSnapshot().handoff).not.toBeNull();
        vi.advanceTimersByTime(1);
        expect(t.getSnapshot().handoff).toBeNull();
        t.close();
    });

    test("a plain number is the same for every turn", () => {
        const t = new LocalTransport(config, 0, 750);
        t.send(tap(0, 2));
        expect(t.getSnapshot().handoff?.endsAt).toBe(START + 750);
        vi.advanceTimersByTime(750);
        t.send(tap(1, 2));
        t.send(tap(1, 0));
        expect(t.getSnapshot().handoff?.endsAt).toBe(START + 750 + 750);
        t.close();
    });

    test("by default it lasts until the last dot has faded, whatever the length of the sequence", () => {
        const t = new LocalTransport(config, 0);
        t.send(tap(0, 2));
        const first = t.getSnapshot().handoff;
        expect(first?.endsAt).toBe(START + handoffMs(1));
        vi.advanceTimersByTime(handoffMs(1));
        expect(t.getSnapshot().handoff).toBeNull();

        const now = START + handoffMs(1);
        t.send(tap(1, 2));
        t.send(tap(1, 0));
        expect(t.getSnapshot().handoff?.endsAt).toBe(now + handoffMs(2));
        expect(handoffMs(2)).toBeGreaterThan(handoffMs(1)); // a longer sequence pauses longer
        t.close();
    });

    test("the next player's stall clock starts only when the handoff has ended", () => {
        const t = new LocalTransport(config, 0, (dots) => 400 * dots);
        t.send(tap(0, 2));
        expect(t.getSnapshot().clock).toBeNull();
        vi.advanceTimersByTime(399);
        expect(t.getSnapshot().clock).toBeNull();
        vi.advanceTimersByTime(1);
        expect(t.getSnapshot().clock).toEqual({
            countdownStartsAt: START + 400 + 10_000,
            stallsOutAt: START + 400 + 20_000,
        });
        t.close();
    });
});