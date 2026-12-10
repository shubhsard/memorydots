import type { EngineConfig } from "@memorydots/engine";

// The match every mode plays, shared so the server and the screens cannot disagree.
// MVP: a single level, the 5x5 grid of 25 dots, two players.
// Stall limits match the spec: 10 s idle, then a visible 10 s countdown.
export const STANDARD_CONFIG: EngineConfig = {
    levels: [{ levelNumber: 1, levelType: "grid", dotCount: 25 }],
    playerCount: 2,
    idleMs: 10_000,
    countdownMs: 10_000,
};

// After a dot is added the screen holds before the next player's turn begins, in four calm steps: it holds
// the finished pattern for HANDOFF_HOLD_MS, with the new dot ringed; then the whole sequence fades to white
// at once over RELEASE_FADE_MS (fading the dots one by one looked like a random event that pulled attention
// from the pattern the next player has to remember); then the ring around the new dot fades over
// RING_FADE_OUT_MS; then, after a short HANDOFF_SETTLE_MS, the turn switches. See handoff.ts.
// (The ring fades in over RING_FADE_IN_MS, which is purely visual and stays in the web app.)
export const HANDOFF_HOLD_MS = 500;
export const RELEASE_FADE_MS = 400;
export const RING_FADE_OUT_MS = 300;
// The turn's timer starts when the dot is added, but the browser starts the fades a frame or two later. This
// buffer makes sure the ring has fully faded before the switch, so nothing is cut off mid-fade.
export const HANDOFF_SETTLE_MS = 100;
