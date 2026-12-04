import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import type { EngineConfig, GameEvent } from "@memorydots/engine";
import { BotTransport } from "./botTransport";
import { BOT_ADD_PAUSE_MS, BOT_DEFAULT_GAP_MS, BOT_MAX_GAP_MS, BOT_MIN_GAP_MS } from "./config";
import { LocalTransport } from "./localTransport";
import type { Snapshot } from "./transport";

const START = 1_000_000; // fake "now" in epoch ms
const HANDOFF = 1_000;
const BOT = 1;
const GAP = BOT_DEFAULT_GAP_MS;
const ADD = BOT_ADD_PAUSE_MS;

const config: EngineConfig = {
    levels: [{ levelNumber: 1, levelType: "grid", dotCount: 4 }],
    playerCount: 2,
    idleMs: 10_000,
    countdownMs: 10_000,
};

const tap = (player: number, dot: number): GameEvent => ({ type: "tap", player, dot });
const leave = (player: number): GameEvent => ({ type: "leave", player });

// With a random source of 0 the bot adds the lowest unused dot.
const make = (firstPlayer = 0) => new BotTransport(new LocalTransport(config, firstPlayer, HANDOFF), BOT, () => 0);

// Moves the fake clock forward in small steps until `done` is true (or fails after 2 minutes).
function advanceUntil(t: BotTransport, done: (s: Snapshot) => boolean) {
    for (let i = 0; i < 1_200 && !done(t.getSnapshot()); i++) vi.advanceTimersByTime(100);
    expect(done(t.getSnapshot())).toBe(true);
}

const humanCanTap = (s: Snapshot) =>
    s.state.phase !== "ended" && s.handoff === null && s.state.activePlayer === 0;

// Plays the first two turns so the bot has measured the human's pace: the human adds dot 2, the bot
// replays it and adds dot 0, then the human replays 2, 0 with `gapMs` between the two taps and adds dot 1.
// Afterwards the sequence is [2, 0, 1], the handoff is running and the bot is about to replay all three.
function humanReplaysWithGap(t: BotTransport, gapMs: number) {
    t.send(tap(0, 2));
    advanceUntil(t, humanCanTap);
    t.send(tap(0, 2));
    vi.advanceTimersByTime(gapMs);
    t.send(tap(0, 0));
    t.send(tap(0, 1));
    expect(t.getSnapshot().state.sequence).toEqual([2, 0, 1]);
}

describe("BotTransport", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(START);
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    // ---------- when the bot acts ----------

    test("does nothing while it is the human's turn", () => {
        const t = make();
        vi.advanceTimersByTime(5_000);
        expect(t.getSnapshot().state.sequence).toEqual([]);
        expect(t.getSnapshot().state.activePlayer).toBe(0);
        t.close();
    });

    test("waits out the handoff, then the default gap, before its first replay tap", () => {
        const t = make();
        t.send(tap(0, 2)); // the human adds dot 2; handoff runs for 1 s
        expect(t.getSnapshot().handoff).not.toBeNull();

        vi.advanceTimersByTime(HANDOFF); // handoff over, the bot's wait begins
        expect(t.getSnapshot().handoff).toBeNull();
        vi.advanceTimersByTime(GAP - 1);
        expect(t.getSnapshot().state.replayIndex).toBe(0); // not yet

        vi.advanceTimersByTime(1);
        const snap = t.getSnapshot();
        expect(snap.lastTap).toEqual({ player: BOT, dot: 2 });
        expect(snap.outcome).toEqual({ kind: "replay_finished" });
        expect(snap.state.phase).toBe("add"); // replayed its single dot: now it adds
        t.close();
    });

    test("pauses longer before adding its new dot, and then the usual handoff follows", () => {
        const t = make();
        t.send(tap(0, 2));
        vi.advanceTimersByTime(HANDOFF + GAP); // the bot replays dot 2
        expect(t.getSnapshot().state.phase).toBe("add");

        vi.advanceTimersByTime(ADD - 1);
        expect(t.getSnapshot().state.sequence).toEqual([2]); // still pausing
        vi.advanceTimersByTime(1);
        const snap = t.getSnapshot();
        expect(snap.state.sequence).toEqual([2, 0]); // random 0 -> the lowest unused dot
        expect(snap.outcome).toEqual({ kind: "dot_added", dot: 0, nextPlayer: 0 });
        expect(snap.handoff).not.toBeNull();
        t.close();
    });

    test("a bot that starts the round adds the first dot after its pause", () => {
        const t = make(BOT);
        vi.advanceTimersByTime(ADD - 1);
        expect(t.getSnapshot().state.sequence).toEqual([]);
        vi.advanceTimersByTime(1);
        expect(t.getSnapshot().state.sequence).toEqual([0]);
        expect(t.getSnapshot().outcome).toEqual({ kind: "dot_added", dot: 0, nextPlayer: 0 });
        t.close();
    });

    test("a rejected tap from the screen does not postpone the bot", () => {
        const t = make();
        t.send(tap(0, 2));
        vi.advanceTimersByTime(HANDOFF + 300); // the bot has GAP - 300 left to wait
        t.send(tap(0, 1)); // not the human's turn: rejected
        expect(t.getSnapshot().outcome).toEqual({ kind: "rejected", reason: "not_your_turn" });

        vi.advanceTimersByTime(GAP - 300 - 1);
        expect(t.getSnapshot().state.replayIndex).toBe(0);
        vi.advanceTimersByTime(1);
        expect(t.getSnapshot().lastTap).toEqual({ player: BOT, dot: 2 }); // on time
        t.close();
    });

    // ---------- pacing: the bot copies the player ----------

    test("the bot replays at the pace of the player's last replay", () => {
        const t = make();
        humanReplaysWithGap(t, 800);

        vi.advanceTimersByTime(HANDOFF); // the bot's turn begins
        for (let tapNumber = 1; tapNumber <= 3; tapNumber++) {
            vi.advanceTimersByTime(799);
            expect(t.getSnapshot().state.replayIndex).toBe(tapNumber - 1); // not yet
            vi.advanceTimersByTime(1);
            expect(t.getSnapshot().lastTap).toEqual({ player: BOT, dot: [2, 0, 1][tapNumber - 1] });
        }
        expect(t.getSnapshot().state.phase).toBe("add");

        vi.advanceTimersByTime(ADD - 1); // the pause before its new dot does not copy the player
        expect(t.getSnapshot().state.sequence).toEqual([2, 0, 1]);
        vi.advanceTimersByTime(1);
        expect(t.getSnapshot().state.sequence).toEqual([2, 0, 1, 3]);
        t.close();
    });

    test("a very slow player does not make the bot slower than its limit", () => {
        const t = make();
        humanReplaysWithGap(t, 5_000);
        vi.advanceTimersByTime(HANDOFF + BOT_MAX_GAP_MS - 1);
        expect(t.getSnapshot().state.replayIndex).toBe(0);
        vi.advanceTimersByTime(1);
        expect(t.getSnapshot().state.replayIndex).toBe(1);
        t.close();
    });

    test("a very fast player does not make the bot faster than its limit", () => {
        const t = make();
        humanReplaysWithGap(t, 50);
        vi.advanceTimersByTime(HANDOFF + BOT_MIN_GAP_MS - 1);
        expect(t.getSnapshot().state.replayIndex).toBe(0);
        vi.advanceTimersByTime(1);
        expect(t.getSnapshot().state.replayIndex).toBe(1);
        t.close();
    });

    test("a rejected tap in the middle of the player's replay does not count as part of their pace", () => {
        const t = make();
        t.send(tap(0, 2));
        advanceUntil(t, humanCanTap);

        t.send(tap(0, 2)); // the replay starts
        vi.advanceTimersByTime(300);
        t.send(tap(0, 99)); // an invalid dot: rejected, not a replay tap
        expect(t.getSnapshot().outcome).toEqual({ kind: "rejected", reason: "invalid_dot" });
        vi.advanceTimersByTime(500);
        t.send(tap(0, 0)); // 800 ms after the first tap: that is their pace (counting the rejected tap would give 400)
        t.send(tap(0, 1));

        vi.advanceTimersByTime(HANDOFF + 799);
        expect(t.getSnapshot().state.replayIndex).toBe(0);
        vi.advanceTimersByTime(1);
        expect(t.getSnapshot().state.replayIndex).toBe(1);
        t.close();
    });

    test("a replay abandoned when a round ended does not leak into the next round's pace", () => {
        const t = make();
        t.send(tap(0, 2));
        advanceUntil(t, humanCanTap);
        t.send(tap(0, 2)); // the human starts replaying...
        t.send(leave(0)); // ...and the round ends

        t.rematch(); // round 2: the bot starts and adds the first dot
        advanceUntil(t, humanCanTap);
        const [first] = t.getSnapshot().state.sequence;
        t.send(tap(0, first)); // one replay tap: no gap to measure, so the bot has no pace yet
        t.send(tap(0, [0, 1, 2, 3].find((d) => d !== first) as number));

        vi.advanceTimersByTime(HANDOFF + GAP - 1); // the default gap, not a huge gap measured from round 1
        expect(t.getSnapshot().state.replayIndex).toBe(0);
        vi.advanceTimersByTime(1);
        expect(t.getSnapshot().state.replayIndex).toBe(1);
        t.close();
    });

    test("the bot keeps the pace it learned into the next round", () => {
        const t = make();
        humanReplaysWithGap(t, 800);
        t.send(leave(0)); // round 1 ends
        t.rematch(); // round 2: the bot starts and adds the first dot
        advanceUntil(t, humanCanTap);

        const [first] = t.getSnapshot().state.sequence;
        t.send(tap(0, first)); // the human replays one dot: no gap to measure
        t.send(tap(0, [0, 1, 2, 3].find((d) => d !== first) as number));

        vi.advanceTimersByTime(HANDOFF + 799); // still the earlier 800 ms, not the default
        expect(t.getSnapshot().state.replayIndex).toBe(0);
        vi.advanceTimersByTime(1);
        expect(t.getSnapshot().state.replayIndex).toBe(1);
        t.close();
    });

    // ---------- whole rounds ----------

    test("the bot never forgets: a whole round ends in Perfect Recall", () => {
        const t = make();
        const outcomes: string[] = [];
        t.onState((s) => s.outcome && outcomes.push(s.outcome.kind));

        // The human plays perfectly: replays what it must, then adds the next dot.
        while (t.getSnapshot().state.phase !== "ended") {
            advanceUntil(t, (s) => s.state.phase === "ended" || humanCanTap(s));
            if (t.getSnapshot().state.phase === "ended") break;
            const { sequence: seq } = t.getSnapshot().state;
            for (const dot of seq) t.send(tap(0, dot));
            if (t.getSnapshot().state.phase === "add") {
                t.send(tap(0, [0, 1, 2, 3].find((d) => !seq.includes(d)) as number));
            }
        }

        expect(t.getSnapshot().state.result).toEqual({ kind: "perfect_recall" });
        expect(t.getSnapshot().state.sequence.length).toBe(4);
        expect(outcomes).not.toContain("rejected"); // the bot never made a wrong move
        t.close();
    });

    test("when the human taps the wrong dot, the bot wins and then stays quiet", () => {
        const t = make();
        t.send(tap(0, 2));
        advanceUntil(t, humanCanTap); // the bot replayed 2 and added dot 0
        expect(t.getSnapshot().state.sequence).toEqual([2, 0]);

        t.send(tap(0, 1)); // should have been 2
        expect(t.getSnapshot().state.result).toEqual({ kind: "loss", loser: 0, winner: BOT, reason: "wrong_tap" });
        expect(vi.getTimerCount()).toBe(0);

        const before = t.getSnapshot();
        vi.advanceTimersByTime(60_000);
        expect(t.getSnapshot()).toBe(before);
        t.close();
    });

    test("leaving while the bot is waiting cancels its tap", () => {
        const t = make();
        t.send(tap(0, 2));
        vi.advanceTimersByTime(HANDOFF + 300); // the bot is mid-wait
        t.send(leave(0));
        expect(t.getSnapshot().state.result).toEqual({ kind: "loss", loser: 0, winner: BOT, reason: "left" });
        expect(vi.getTimerCount()).toBe(0);

        vi.advanceTimersByTime(10_000);
        expect(t.getSnapshot().state.replayIndex).toBe(0);
        t.close();
    });

    // ---------- rematch ----------

    test("a rematch starts a new round, and the bot adds first when it is its turn to start", () => {
        const t = make(); // round 1: the human starts
        t.send(leave(0));
        expect(t.getSnapshot().state.phase).toBe("ended");

        t.rematch(); // round 2: the starter alternates, so the bot starts
        expect(t.getSnapshot().roundNumber).toBe(2);
        expect(t.getSnapshot().state.activePlayer).toBe(BOT);
        vi.advanceTimersByTime(ADD - 1);
        expect(t.getSnapshot().state.sequence).toEqual([]);
        vi.advanceTimersByTime(1);
        expect(t.getSnapshot().state.sequence).toEqual([0]);

        // Round 3: the human starts again, and the bot waits.
        t.send(leave(0));
        t.rematch();
        expect(t.getSnapshot().roundNumber).toBe(3);
        vi.advanceTimersByTime(5_000);
        expect(t.getSnapshot().state.sequence).toEqual([]);
        t.close();
    });

    // ---------- the bot's seat is the bot's alone ----------

    test("events for the bot's seat from the screen are ignored", () => {
        const t = make();
        const before = t.getSnapshot();
        t.send(tap(BOT, 3));
        t.send({ type: "timeout", player: BOT });
        t.send(leave(BOT));
        expect(t.getSnapshot()).toBe(before); // nothing happened, nothing was published
        t.close();
    });

    // ---------- passing through and closing ----------

    test("onState passes snapshots through, immediately and after every change", () => {
        const t = make();
        const seen: Snapshot[] = [];
        const unsubscribe = t.onState((s) => seen.push(s));
        expect(seen.length).toBe(1);

        t.send(tap(0, 2));
        expect(seen.length).toBe(2);
        expect(seen[1].outcome).toEqual({ kind: "dot_added", dot: 2, nextPlayer: 1 });

        unsubscribe();
        vi.advanceTimersByTime(HANDOFF); // handoff ends: the bot's wait begins; we hear nothing
        expect(seen.length).toBe(2);
        t.close();
    });

    test("close stops the bot, the clock and every listener", () => {
        const t = make();
        const seen: Snapshot[] = [];
        t.onState((s) => seen.push(s));
        t.send(tap(0, 2));
        vi.advanceTimersByTime(HANDOFF + 300); // mid-wait

        t.close();
        expect(vi.getTimerCount()).toBe(0);
        const count = seen.length;
        vi.advanceTimersByTime(60_000);
        t.send(tap(0, 1)); // ignored after close
        t.rematch();
        expect(seen.length).toBe(count);
        expect(t.getSnapshot().state.replayIndex).toBe(0);
    });
});