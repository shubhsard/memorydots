import {
    HANDOFF_HOLD_MS,
    HANDOFF_SETTLE_MS,
    RELEASE_FADE_MS,
    RELEASE_STAGGER_MAX_MS,
    RELEASE_WINDOW_MS,
} from "./config";

// The pause after a dot is added. Pure, and used by both the transport (when the turn switches) and the
// board (when each dot starts to fade), so the two always agree. When the Remote server is built this
// moves to the shared package, so the server and every screen use the same function.

/** The gap between one dot starting to fade and the next: at most a fixed step, shrinking for long sequences. */
export function releaseStaggerMs(total: number): number {
    if (total <= 1) return 0;
    return Math.min(RELEASE_STAGGER_MAX_MS, RELEASE_WINDOW_MS / (total - 1));
}

/**
 * When the dot in place `place` (1 is the first of the sequence) starts to fade, counted from the moment
 * the dot was added. `total` is the number of dots in the sequence, the new one included.
 */
export function releaseDelayMs(place: number, total: number): number {
    return Math.round(HANDOFF_HOLD_MS + Math.max(place - 1, 0) * releaseStaggerMs(total));
}

/**
 * How long the pause lasts: until the last dot has finished fading, plus a short settle so it has surely
 * finished on screen, and only then does the turn switch.
 */
export function handoffMs(total: number): number {
    return releaseDelayMs(Math.max(total, 1), Math.max(total, 1)) + RELEASE_FADE_MS + HANDOFF_SETTLE_MS;
}