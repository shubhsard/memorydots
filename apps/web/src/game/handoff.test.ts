import { describe, expect, test } from "vitest";
import {
    HANDOFF_HOLD_MS,
    HANDOFF_SETTLE_MS,
    RELEASE_FADE_MS,
    RELEASE_STAGGER_MAX_MS,
    RELEASE_WINDOW_MS,
} from "./config";
import { handoffMs, releaseDelayMs, releaseStaggerMs } from "./handoff";

describe("releaseStaggerMs", () => {
    test("a single dot has nothing to wait for", () => {
        expect(releaseStaggerMs(1)).toBe(0);
    });

    test("short sequences use the full step between dots", () => {
        expect(releaseStaggerMs(2)).toBe(RELEASE_STAGGER_MAX_MS);
        expect(releaseStaggerMs(4)).toBe(RELEASE_STAGGER_MAX_MS);
    });

    test("long sequences shrink the step so the ripple fits its window", () => {
        for (let total = 2; total <= 26; total++) {
            const stagger = releaseStaggerMs(total);
            expect(stagger).toBeLessThanOrEqual(RELEASE_STAGGER_MAX_MS);
            expect(stagger * (total - 1)).toBeLessThanOrEqual(RELEASE_WINDOW_MS + 1e-6);
        }
        expect(releaseStaggerMs(25)).toBe(50); // 1200 ms over 24 gaps
    });
});

describe("releaseDelayMs", () => {
    test("the first dot starts after the hold, and later dots follow in order", () => {
        expect(releaseDelayMs(1, 4)).toBe(HANDOFF_HOLD_MS);
        const delays = [1, 2, 3, 4].map((place) => releaseDelayMs(place, 4));
        expect(delays).toEqual([500, 700, 900, 1100]);
    });

    test("a single dot waits only for the hold", () => {
        expect(releaseDelayMs(1, 1)).toBe(HANDOFF_HOLD_MS);
    });

    test("every later dot starts later than the one before it, for any length", () => {
        for (let total = 2; total <= 26; total++) {
            for (let place = 2; place <= total; place++) {
                expect(releaseDelayMs(place, total)).toBeGreaterThan(releaseDelayMs(place - 1, total) - 1);
            }
        }
    });
});

describe("handoffMs", () => {
    test("the turn switches only after the last dot has finished fading, with a settle to spare", () => {
        for (let total = 1; total <= 26; total++) {
            const lastDotDone = releaseDelayMs(total, total) + RELEASE_FADE_MS;
            expect(handoffMs(total)).toBe(lastDotDone + HANDOFF_SETTLE_MS);
            expect(handoffMs(total)).toBeGreaterThan(lastDotDone);
        }
    });

    test("it grows with the sequence but never beyond the hold, the window, one fade and the settle", () => {
        expect(handoffMs(1)).toBe(HANDOFF_HOLD_MS + RELEASE_FADE_MS + HANDOFF_SETTLE_MS);
        for (let total = 1; total <= 26; total++) {
            expect(handoffMs(total)).toBeLessThanOrEqual(
                HANDOFF_HOLD_MS + RELEASE_WINDOW_MS + RELEASE_FADE_MS + HANDOFF_SETTLE_MS
            );
            if (total > 1) expect(handoffMs(total)).toBeGreaterThan(handoffMs(total - 1) - 1);
        }
        expect(handoffMs(25)).toBe(2_100);
    });

    test("an empty or nonsensical length is treated as one dot", () => {
        expect(handoffMs(0)).toBe(handoffMs(1));
        expect(handoffMs(-3)).toBe(handoffMs(1));
    });
});