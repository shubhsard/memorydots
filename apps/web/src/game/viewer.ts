import { getDotViews } from "./boardModel";
import type { DotView } from "./boardModel";
import type { Snapshot } from "./transport";
import { displayedActivePlayer } from "./turn";

// What one person's screen shows. `me` is the engine player index this screen belongs to, or null
// when the screen is shared (Local: two people, one playground, so everything is for whoever is active).

/**
 * The board for this viewer. The waiting player watches the active player's taps live (the blue dots
 * come from the shared state), but cannot tap: only the viewer's own turn is tappable.
 */
export function viewerDotViews(snapshot: Snapshot, me: number | null): DotView[] {
    const views = getDotViews(snapshot);
    if (me === null || snapshot.state.activePlayer === me) return views;
    return views.map((view) => (view.tappable ? { ...view, tappable: false } : view));
}

/** The border around the dots: blue (your turn), grey (the opponent's turn) or none (no round is on). */
export type BorderState = "blue" | "grey" | "none";

export interface PlaygroundState {
    border: BorderState;
}

/**
 * The border says whose turn it is for this screen: blue on your own turn, grey while you wait, and the
 * blue coming back says "your turn". A shared playground (Local) has no "you", so it stays blue while a
 * round is live. There is nothing over the dots: the grey border, the avatar ring and the guide message
 * say you cannot tap now. It follows the displayed turn, so the handoff pause keeps the adder's border
 * blue until the turn switches.
 */
export function playgroundState(snapshot: Snapshot, me: number | null): PlaygroundState {
    if (snapshot.state.phase === "ended") return { border: "none" };
    if (me === null) return { border: "blue" };
    return { border: displayedActivePlayer(snapshot) === me ? "blue" : "grey" };
}