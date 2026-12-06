import { describe, expect, test } from "vitest";
import type { EngineConfig, GameEvent } from "@memorydots/engine";
import { dotLabel, getColumns, getDotViews, getIdleDotViews } from "./boardModel";
import type { DotView } from "./boardModel";
import { LOCAL_CONFIG, REST_SHADE_FIRST, REST_SHADE_LAST } from "./config";
import { releaseDelayMs } from "./handoff";
import { restShade } from "./shade";
import { snapshotAfter as run } from "./testSupport";

const tap = (player: number, dot: number): GameEvent => ({ type: "tap", player, dot });

const tappable = (views: DotView[]) => views.filter((v) => v.tappable).length;

describe("getColumns", () => {
    test("makes a roughly square grid", () => {
        expect(getColumns(25)).toBe(5);
        expect(getColumns(9)).toBe(3);
        expect(getColumns(4)).toBe(2);
        expect(getColumns(8)).toBe(3);
    });
});

describe("getIdleDotViews", () => {
    test("the empty board has every dot dim and untappable", () => {
        const views = getIdleDotViews(25);
        expect(views.length).toBe(25);
        expect(views.every((v) => v.tone === "dim" && v.mark === "none" && !v.tappable)).toBe(true);
    });
});

describe("getDotViews", () => {
    test("turn 1 has no replay: every dot is plain, tappable and one to add", () => {
        const views = getDotViews(run(LOCAL_CONFIG, []));
        expect(views.length).toBe(25);
        expect(views.every((v) => v.mark === "none" && v.tone === "idle" && v.tappable && v.addable === true)).toBe(true);
    });

    test("once the handoff is over the next player's board is fresh", () => {
        const fresh = getDotViews(run(LOCAL_CONFIG, [tap(0, 3)])); // P1 now replays [3]
        expect(tappable(fresh)).toBe(25);
        expect(fresh.every((v) => v.mark === "none" && v.tone === "idle" && v.addable === undefined)).toBe(true);
    });

    test("during the handoff the new dot is ringed and nothing is tappable", () => {
        const afterAdd = run(LOCAL_CONFIG, [tap(0, 3)]);
        const views = getDotViews({ ...afterAdd, handoff: { fromPlayer: 0, dot: 3, endsAt: 1_000 } });
        expect(views[3]).toEqual({ dot: 3, tone: "tapped", mark: "none", tappable: false, shade: REST_SHADE_LAST, number: 1, releaseDelay: releaseDelayMs(1, 1), added: true });
        expect(views[0]).toEqual({ dot: 0, tone: "idle", mark: "none", tappable: false });
        expect(tappable(views)).toBe(0);
    });

    test("during the handoff the dots tapped this turn keep their shades, and only the new dot is ringed", () => {
        // P0 added 3; P1 replayed it and added 7. The sequence is [3, 7].
        const afterAdd = run(LOCAL_CONFIG, [tap(0, 3), tap(1, 3), tap(1, 7)]);
        const views = getDotViews({ ...afterAdd, handoff: { fromPlayer: 1, dot: 7, endsAt: 1_000 } });
        expect(views[3]).toEqual({ dot: 3, tone: "tapped", mark: "none", tappable: false, shade: REST_SHADE_FIRST, number: 1, releaseDelay: releaseDelayMs(1, 2) });
        expect(views[7]).toEqual({ dot: 7, tone: "tapped", mark: "none", tappable: false, shade: REST_SHADE_LAST, number: 2, releaseDelay: releaseDelayMs(2, 2), added: true });
        expect(views.filter((v) => v.added).length).toBe(1);
        expect(views[0]).toEqual({ dot: 0, tone: "idle", mark: "none", tappable: false });
    });

    test("a dot's shade does not change between its replay, the add phase and the handoff", () => {
        // P0 replays [3, 7] then adds 12. Dot 3 is the first of three taps in that turn.
        const events = [tap(0, 3), tap(1, 3), tap(1, 7), tap(0, 3), tap(0, 7)];
        const adding = getDotViews(run(LOCAL_CONFIG, events))[3].shade;
        const replaying = getDotViews(run(LOCAL_CONFIG, events.slice(0, 4)))[3].shade;
        const afterAdd = run(LOCAL_CONFIG, [...events, tap(0, 12)]);
        const handoff = getDotViews({ ...afterAdd, handoff: { fromPlayer: 0, dot: 12, endsAt: 1_000 } })[3].shade;
        expect(adding).toBe(restShade(0, 3));
        expect(replaying).toBe(adding);
        expect(handoff).toBe(adding);
    });

    test("during a replay, tapped dots rest in blue; the rest stay tappable", () => {
        const snap = run(LOCAL_CONFIG, [tap(0, 3), tap(1, 3), tap(1, 7), tap(0, 3)]); // P0 replaying [3,7], 1 done
        expect(snap.state.phase).toBe("replay");
        expect(snap.state.replayIndex).toBe(1);
        const views = getDotViews(snap);
        expect(views[3]).toEqual({ dot: 3, tone: "tapped", mark: "none", tappable: false, shade: restShade(0, 3), number: 1 });
        expect(views[7]).toEqual({ dot: 7, tone: "idle", mark: "none", tappable: true }); // not given away
        expect(tappable(views)).toBe(24);
    });

    test("every dot not yet replayed looks the same, so the board gives nothing away", () => {
        const snap = run(LOCAL_CONFIG, [tap(0, 3), tap(1, 3), tap(1, 7), tap(0, 3)]); // P0 replaying [3,7], 1 done
        const untapped = getDotViews(snap).filter((v) => v.tappable).map(({ dot: _dot, ...look }) => JSON.stringify(look));
        expect(untapped.length).toBe(24);
        expect(new Set(untapped).size).toBe(1);
    });

    test("once the whole sequence is replayed, the other dots are the ones to add from", () => {
        const snap = run(LOCAL_CONFIG, [tap(0, 3), tap(1, 3)]); // P1 replayed [3], now adds
        expect(snap.state.phase).toBe("add");
        const views = getDotViews(snap);
        expect(views[3]).toEqual({ dot: 3, tone: "tapped", mark: "none", tappable: false, shade: restShade(0, 2), number: 1 });
        expect(views[0]).toEqual({ dot: 0, tone: "idle", mark: "none", tappable: true, addable: true });
        expect(tappable(views)).toBe(24);
    });

    test("a wrong tap shows a red cross on the tapped dot and blue on the right one", () => {
        const snap = run(LOCAL_CONFIG, [tap(0, 3), tap(1, 9)]); // should have been 3
        expect(snap.state.phase).toBe("ended");
        const views = getDotViews(snap);
        expect(views[9]).toEqual({ dot: 9, tone: "red", mark: "cross", tappable: false });
        expect(views[3]).toEqual({ dot: 3, tone: "blue", mark: "none", tappable: false });
        expect(tappable(views)).toBe(0);
        expect(views[0]).toEqual({ dot: 0, tone: "dim", mark: "none", tappable: false });
    });

    test("a stall timeout mid-replay keeps the tapped dots and makes nothing tappable", () => {
        const snap = run(LOCAL_CONFIG, [
            tap(0, 3),
            tap(1, 3),
            tap(1, 7),
            tap(0, 3),
            { type: "timeout", player: 0 },
        ]);
        expect(snap.state.phase).toBe("ended");
        const views = getDotViews(snap);
        expect(views[3].tone).toBe("tapped");
        expect(views.some((v) => v.mark === "cross")).toBe(false);
        expect(tappable(views)).toBe(0);
    });

    test("Perfect Recall leaves every dot tapped, deeper the later it came, and nothing tappable", () => {
        const small: EngineConfig = {
            levels: [{ levelNumber: 1, levelType: "grid", dotCount: 4 }],
            playerCount: 2,
            idleMs: 10_000,
            countdownMs: 10_000,
        };
        const snap = run(small, [
            tap(0, 2),
            tap(1, 2), tap(1, 0),
            tap(0, 2), tap(0, 0), tap(0, 3),
            tap(1, 2), tap(1, 0), tap(1, 3), tap(1, 1),
            tap(0, 2), tap(0, 0), tap(0, 3), tap(0, 1),
        ]);
        expect(snap.state.result).toEqual({ kind: "perfect_recall" });
        const views = getDotViews(snap);
        expect(views.every((v) => v.tone === "tapped" && v.mark === "none" && !v.tappable)).toBe(true);
        // The sequence is [2, 0, 3, 1]: each dot rests deeper than the one before it.
        const shades = [2, 0, 3, 1].map((dot) => views[dot].shade as number);
        expect(shades[0]).toBeLessThan(shades[1]);
        expect(shades[1]).toBeLessThan(shades[2]);
        expect(shades[2]).toBeLessThan(shades[3]);
    });
});

describe("the release at the end of a turn", () => {
    // P0 added 3; P1 replayed it, added 7; P0 replayed both and added 12. The sequence is [3, 7, 12].
    const events = [tap(0, 3), tap(1, 3), tap(1, 7), tap(0, 3), tap(0, 7), tap(0, 12)];
    const afterAdd = run(LOCAL_CONFIG, events);
    const handoffViews = getDotViews({ ...afterAdd, handoff: { fromPlayer: 0, dot: 12, endsAt: 1_000 } });

    test("each tapped dot starts fading in the order of the sequence, the new dot last", () => {
        const delays = [3, 7, 12].map((dot) => handoffViews[dot].releaseDelay as number);
        expect(delays).toEqual([1, 2, 3].map((place) => releaseDelayMs(place, 3)));
        expect(delays[0]).toBeLessThan(delays[1]);
        expect(delays[1]).toBeLessThan(delays[2]);
    });

    test("untapped dots are not released, and nothing is released outside a handoff", () => {
        expect(handoffViews[0].releaseDelay).toBeUndefined();
        expect(handoffViews.filter((v) => v.releaseDelay !== undefined).length).toBe(3);
        expect(getDotViews(afterAdd).every((v) => v.releaseDelay === undefined)).toBe(true);
    });

    test("only the new dot is ringed, and it is the one released last", () => {
        const ringed = handoffViews.filter((v) => v.added);
        expect(ringed.map((v) => v.dot)).toEqual([12]);
        const last = Math.max(...handoffViews.map((v) => v.releaseDelay ?? -1));
        expect(handoffViews[12].releaseDelay).toBe(last);
    });
});

describe("numbers on the dots", () => {
    test("a tapped dot carries its place in the sequence, and untapped dots carry none", () => {
        // P0 added 3; P1 replayed it and added 7; P0 has replayed 3 so far.
        const views = getDotViews(run(LOCAL_CONFIG, [tap(0, 3), tap(1, 3), tap(1, 7), tap(0, 3)]));
        expect(views[3].number).toBe(1);
        expect(views[7].number).toBeUndefined(); // 7 is next, not yet tapped
        expect(views[0].number).toBeUndefined();
    });

    test("in the add phase the whole sequence is numbered in order", () => {
        const views = getDotViews(run(LOCAL_CONFIG, [tap(0, 3), tap(1, 3), tap(1, 7), tap(0, 3), tap(0, 7)]));
        expect(views[3].number).toBe(1);
        expect(views[7].number).toBe(2);
        expect(views.filter((v) => v.number !== undefined).length).toBe(2);
    });

    test("the added dot gets the next number, during the handoff too", () => {
        const afterAdd = run(LOCAL_CONFIG, [tap(0, 3), tap(1, 3), tap(1, 7)]);
        const views = getDotViews({ ...afterAdd, handoff: { fromPlayer: 1, dot: 7, endsAt: 1_000 } });
        expect([views[3].number, views[7].number]).toEqual([1, 2]);
    });

    test("Perfect Recall numbers every dot of the sequence in order", () => {
        const four: EngineConfig = { ...LOCAL_CONFIG, levels: [{ levelNumber: 1, levelType: "grid", dotCount: 4 }] };
        const views = getDotViews(run(four, [
            tap(0, 2),
            tap(1, 2), tap(1, 0),
            tap(0, 2), tap(0, 0), tap(0, 3),
            tap(1, 2), tap(1, 0), tap(1, 3), tap(1, 1),
            tap(0, 2), tap(0, 0), tap(0, 3), tap(0, 1),
        ]));
        expect([2, 0, 3, 1].map((dot) => views[dot].number)).toEqual([1, 2, 3, 4]);
    });

    test("a wrong tap keeps the numbers of the dots already tapped, and numbers neither dot involved", () => {
        // P0 added 3; P1 replayed it, added 7; P0 replays 3 correctly, then taps 9 instead of 7.
        const views = getDotViews(run(LOCAL_CONFIG, [tap(0, 3), tap(1, 3), tap(1, 7), tap(0, 3), tap(0, 9)]));
        expect(views[3].number).toBe(1);
        expect(views[9].number).toBeUndefined(); // the wrong dot shows a cross
        expect(views[7].number).toBeUndefined(); // the right dot is revealed, not numbered
    });
});

describe("dotLabel", () => {
    test("describes position and state without relying on colour", () => {
        const view = (over: Partial<DotView>): DotView => ({
            dot: 7,
            tone: "idle",
            mark: "none",
            tappable: true,
            ...over,
        });
        expect(dotLabel(view({}), 5)).toBe("Row 2, column 3");
        expect(dotLabel(view({ tone: "tapped", shade: 0.4, tappable: false }), 5)).toBe(
            "Row 2, column 3, replayed correctly"
        );
        expect(dotLabel(view({ tone: "tapped", shade: 0.4, number: 3, tappable: false }), 5)).toBe(
            "Row 2, column 3, number 3, replayed correctly"
        );
        expect(dotLabel(view({ tone: "tapped", shade: 0.55, number: 4, tappable: false, added: true }), 5)).toBe(
            "Row 2, column 3, number 4, the new dot"
        );
        expect(dotLabel(view({ addable: true }), 5)).toBe("Row 2, column 3, available to add");
        expect(dotLabel(view({ addable: true, tappable: false }), 5)).toBe("Row 2, column 3, not available"); // the waiting player
        expect(dotLabel(view({ mark: "cross", tone: "red", tappable: false }), 5)).toBe(
            "Row 2, column 3, wrong tap"
        );
        expect(dotLabel(view({ tone: "dim", tappable: false }), 5)).toBe("Row 2, column 3, not available");
    });
});