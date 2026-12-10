import { HANDOFF_HOLD_MS, HANDOFF_SETTLE_MS, RELEASE_FADE_MS, RING_FADE_OUT_MS } from "./config";

// The pause after a dot is added, as one timeline that the host (when the turn switches) and the board
// (when each step starts) both read, so they always agree. The same for every turn, whatever the length of
// the sequence. It lives here, not in the web app, so the Remote server switches the turn at the same
// moment the screens finish fading.
//
//   0 ........ the dot is added: it turns blue and its ring fades in
//   HOLD ..... the whole sequence fades to white at once (RELEASE_FADE_MS)
//   + FADE ... the ring around the new dot fades out (RING_FADE_OUT_MS)
//   + RING ... a short settle, then the turn switches

/** When the whole sequence starts to fade to white, from the moment the dot was added. */
export const RELEASE_START_MS = HANDOFF_HOLD_MS;

/** When the ring around the new dot starts to fade out: after the dots have finished fading. */
export const RING_FADE_OUT_START_MS = HANDOFF_HOLD_MS + RELEASE_FADE_MS;

/** How long the pause lasts: until the ring has finished fading, plus a settle, and only then does the turn switch. */
export const HANDOFF_MS = RING_FADE_OUT_START_MS + RING_FADE_OUT_MS + HANDOFF_SETTLE_MS;
