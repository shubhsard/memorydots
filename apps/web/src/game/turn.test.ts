import { describe, expect, test } from "vitest";
import type { GameEvent } from "@memorydots/engine";
import { LOCAL_CONFIG } from "./config";
import { snapshotAfter } from "./testSupport";
import { displayedActivePlayer } from "./turn";

const tap = (player: number, dot: number): GameEvent => ({ type: "tap", player, dot });

describe("displayedActivePlayer", () => {
    test("is the engine's active player outside a handoff", () => {
        expect(displayedActivePlayer(snapshotAfter(LOCAL_CONFIG, []))).toBe(0);
        expect(displayedActivePlayer(snapshotAfter(LOCAL_CONFIG, [tap(0, 3)]))).toBe(1);
    });

    test("during a handoff it still shows the player who added the dot", () => {
        const afterAdd = snapshotAfter(LOCAL_CONFIG, [tap(0, 3)]); // engine says player 1 is next
        const during = { ...afterAdd, handoff: { fromPlayer: 0, dot: 3, endsAt: 1_000 } };
        expect(during.state.activePlayer).toBe(1);
        expect(displayedActivePlayer(during)).toBe(0);
    });
});