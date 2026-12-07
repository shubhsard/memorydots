import { describe, expect, test } from "vitest";
import {
    HANDOFF_HOLD_MS,
    HANDOFF_SETTLE_MS,
    RELEASE_FADE_MS,
    RING_FADE_IN_MS,
    RING_FADE_OUT_MS,
} from "./config";
import { HANDOFF_MS, RELEASE_START_MS, RING_FADE_OUT_START_MS } from "./handoff";

describe("the handoff timeline", () => {
    test("the sequence starts fading after the hold", () => {
        expect(RELEASE_START_MS).toBe(HANDOFF_HOLD_MS);
    });

    test("the ring starts fading only after the whole sequence has finished fading", () => {
        expect(RING_FADE_OUT_START_MS).toBe(RELEASE_START_MS + RELEASE_FADE_MS);
        expect(RING_FADE_OUT_START_MS).toBeGreaterThanOrEqual(RELEASE_START_MS + RELEASE_FADE_MS);
    });

    test("the turn switches only after the ring has finished fading, with a settle to spare", () => {
        const ringGone = RING_FADE_OUT_START_MS + RING_FADE_OUT_MS;
        expect(HANDOFF_MS).toBe(ringGone + HANDOFF_SETTLE_MS);
        expect(HANDOFF_MS).toBeGreaterThan(ringGone);
    });

    test("the ring has faded in before the sequence starts to fade", () => {
        expect(RING_FADE_IN_MS).toBeLessThanOrEqual(HANDOFF_HOLD_MS);
    });

    test("with the default settings the whole pause is 1.3 seconds, whatever the sequence", () => {
        expect(HANDOFF_MS).toBe(1_300);
    });
});