import { describe, expect, test } from "vitest";
import type { GameEvent } from "@memorydots/engine";
import { LOCAL_CONFIG } from "./config";
import { SHOW_NUMBERS_TO_WAITING } from "./config";
import { restShade } from "./shade";
import { snapshotAfter as run } from "./testSupport";
import { playgroundState, viewerDotViews } from "./viewer";
import type { Snapshot } from "./transport";

const tap = (player: number, dot: number): GameEvent => ({ type: "tap", player, dot });
const tappableCount = (s: Snapshot, me: number | null) => viewerDotViews(s, me).filter((v) => v.tappable).length;
const withHandoff = (s: Snapshot, fromPlayer: number, dot: number): Snapshot => ({
    ...s,
    handoff: { fromPlayer, dot, endsAt: 0 },
});

describe("viewerDotViews", () => {
    test("a shared screen (me = null) is the plain board", () => {
        const s = run(LOCAL_CONFIG, [tap(0, 3)]);
        expect(tappableCount(s, null)).toBe(25);
    });

    test("on my turn every dot that can be tapped is tappable", () => {
        const s = run(LOCAL_CONFIG, []); // player 0 adds the first dot
        expect(tappableCount(s, 0)).toBe(25);
    });

    test("on the other player's turn nothing is tappable, but the marks are still shown", () => {
        const s = run(LOCAL_CONFIG, []); // player 0's turn, viewed by player 1
        const views = viewerDotViews(s, 1);
        expect(views.some((v) => v.tappable)).toBe(false);
        expect(views.every((v) => v.mark === "plus" && v.tone === "idle")).toBe(true);
    });

    test("the waiting player sees the active player's replay taps turn blue live", () => {
        // Player 0 added dot 3; player 1 is replaying it, viewed by player 0.
        const before = viewerDotViews(run(LOCAL_CONFIG, [tap(0, 3)]), 0);
        expect(before[3].mark).toBe("ask"); // nothing replayed yet, so it still reads "which one is it?"
        expect(before.every((v) => v.mark === "ask" && !v.tappable)).toBe(true);

        // Player 1 has replayed dot 3 and now adds; player 0 watches.
        const after = viewerDotViews(run(LOCAL_CONFIG, [tap(0, 3), tap(1, 3)]), 0, false); // numbers are tested below
        expect(after[3]).toEqual({ dot: 3, tone: "tapped", mark: "none", tappable: false, shade: restShade(0, 2) });
        expect(after[5]).toEqual({ dot: 5, tone: "idle", mark: "plus", tappable: false });
    });

    test("during a handoff nobody can tap, whoever is viewing", () => {
        const s = withHandoff(run(LOCAL_CONFIG, [tap(0, 3)]), 0, 3);
        expect(tappableCount(s, 0)).toBe(0);
        expect(tappableCount(s, 1)).toBe(0);
        expect(tappableCount(s, null)).toBe(0);
    });

    test("once the round has ended nothing is tappable", () => {
        const s = run(LOCAL_CONFIG, [tap(0, 3), tap(1, 9)]); // wrong tap
        expect(tappableCount(s, 0)).toBe(0);
        expect(tappableCount(s, 1)).toBe(0);
    });
});

describe("numbers on the board", () => {
    // P0 added 3, P1 replayed it and added 7, and P0 has replayed 3 so far: P0 is mid-replay.
    const midReplay = run(LOCAL_CONFIG, [tap(0, 3), tap(1, 3), tap(1, 7), tap(0, 3)]);

    test("a shared screen shows the numbers", () => {
        expect(viewerDotViews(midReplay, null)[3].number).toBe(1);
    });

    test("the player whose turn it is sees their numbers", () => {
        expect(viewerDotViews(midReplay, 0)[3].number).toBe(1);
    });

    test("the waiting player sees the numbers appear when the setting shows them", () => {
        const views = viewerDotViews(midReplay, 1, true);
        expect(views[3].tone).toBe("tapped");
        expect(views[3].shade).toBe(restShade(0, 3));
        expect(views[3].number).toBe(1);
    });

    test("with the setting off, the waiting player sees the blue dots but not the numbers", () => {
        const views = viewerDotViews(midReplay, 1, false);
        expect(views[3].tone).toBe("tapped");
        expect(views[3].shade).toBe(restShade(0, 3));
        expect(views[3].number).toBeUndefined();
    });

    test("by default the waiting player follows the SHOW_NUMBERS_TO_WAITING setting", () => {
        expect(viewerDotViews(midReplay, 1)[3].number !== undefined).toBe(SHOW_NUMBERS_TO_WAITING);
    });

    test("during the handoff the adder sees their numbers; the other player only when the setting shows them", () => {
        const s = withHandoff(run(LOCAL_CONFIG, [tap(0, 3)]), 0, 3);
        expect(viewerDotViews(s, 0, false)[3].number).toBe(1);
        expect(viewerDotViews(s, 1, false)[3].number).toBeUndefined();
        expect(viewerDotViews(s, 1, true)[3].number).toBe(1);
    });

    test("once the round has ended both players see the numbers", () => {
        const ended = run(LOCAL_CONFIG, [tap(0, 3), tap(1, 3), tap(1, 7), tap(0, 3), tap(0, 9)]);
        expect(viewerDotViews(ended, 0, false)[3].number).toBe(1);
        expect(viewerDotViews(ended, 1, false)[3].number).toBe(1); // even with the setting off
        expect(viewerDotViews(ended, 1, true)[3].number).toBe(1);
    });

    test("the numbers do not change what is tappable", () => {
        expect(viewerDotViews(midReplay, 1).some((v) => v.tappable)).toBe(false);
        expect(viewerDotViews(midReplay, 0).filter((v) => v.tappable).length).toBe(24); // every dot not yet tapped
    });
});

describe("playgroundState", () => {
    test("a shared screen has the border while the round is live and nothing after", () => {
        expect(playgroundState(run(LOCAL_CONFIG, []), null)).toEqual({ active: true, waiting: false });
        expect(playgroundState(run(LOCAL_CONFIG, [tap(0, 3), tap(1, 9)]), null)).toEqual({ active: false, waiting: false });
    });

    test("the border stays on both screens for the whole round; only the veil follows the turn", () => {
        const mine = run(LOCAL_CONFIG, []);
        expect(playgroundState(mine, 0)).toEqual({ active: true, waiting: false });
        expect(playgroundState(mine, 1)).toEqual({ active: true, waiting: true });

        const theirs = run(LOCAL_CONFIG, [tap(0, 3), tap(1, 3)]); // player 1 is now adding
        expect(playgroundState(theirs, 0)).toEqual({ active: true, waiting: true });
        expect(playgroundState(theirs, 1)).toEqual({ active: true, waiting: false });
    });

    test("the handoff keeps the adder's board live for a moment", () => {
        // Player 0 just added dot 3: the engine has passed the turn, the screen has not yet.
        const s = withHandoff(run(LOCAL_CONFIG, [tap(0, 3)]), 0, 3);
        expect(playgroundState(s, 0)).toEqual({ active: true, waiting: false });
        expect(playgroundState(s, 1)).toEqual({ active: true, waiting: true });
    });

    test("once the round has ended neither the border nor the veil shows", () => {
        const s = run(LOCAL_CONFIG, [tap(0, 3), tap(1, 9)]);
        expect(playgroundState(s, 0)).toEqual({ active: false, waiting: false });
        expect(playgroundState(s, 1)).toEqual({ active: false, waiting: false });
    });
});