import { getDotViews } from "./boardModel";
import type { DotView } from "./boardModel";
import type { Snapshot } from "./transport";
import { displayedActivePlayer } from "./turn";

// What one person's screen shows. `me` is the engine player index this screen belongs to, or null
// when the screen is shared (Local: two people, one playground, so everything is for whoever is active).

/**
 * The board for this viewer. The waiting player watches the active player's taps live (ticks and
 * plus marks come from the shared state), but cannot tap: only the viewer's own turn is tappable.
 */
export function viewerDotViews(snapshot: Snapshot, me: number | null): DotView[] {
    const views = getDotViews(snapshot);
    if (me === null || snapshot.state.activePlayer === me) return views;
    return views.map((view) => (view.tappable ? { ...view, tappable: false } : view));
}

export interface PlaygroundState {
    /** The blue border: this screen's player is the active one. */
    active: boolean;
    /** The blue overlay on the dots: this screen's player is waiting for the other. */
    waiting: boolean;
}

/**
 * Spec section 8: the active player's playground has a blue border, the waiting player's has a
 * blue overlay on the dots, and a shared playground (Local) has just the border while a round is live.
 * It follows the displayed turn, so the handoff pause keeps the adder's border for a moment.
 */
export function playgroundState(snapshot: Snapshot, me: number | null): PlaygroundState {
    if (snapshot.state.phase === "ended") return { active: false, waiting: false };
    if (me === null) return { active: true, waiting: false };
    const mine = displayedActivePlayer(snapshot) === me;
    return { active: mine, waiting: !mine };
}