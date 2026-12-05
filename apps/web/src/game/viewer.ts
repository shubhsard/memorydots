import { getDotViews } from "./boardModel";
import type { DotView } from "./boardModel";
import type { Snapshot } from "./transport";
import { displayedActivePlayer } from "./turn";

// What one person's screen shows. `me` is the engine player index this screen belongs to, or null
// when the screen is shared (Local: two people, one playground, so everything is for whoever is active).

/**
 * The board for this viewer. The waiting player watches the active player's taps live (the blue dots
 * and the marks come from the shared state), but cannot tap: only the viewer's own turn is tappable.
 */
export function viewerDotViews(snapshot: Snapshot, me: number | null): DotView[] {
    const views = getDotViews(snapshot);
    if (me === null || snapshot.state.activePlayer === me) return views;
    return views.map((view) => (view.tappable ? { ...view, tappable: false } : view));
}

export interface PlaygroundState {
    /** The blue border: a game is on. It stays for the whole round, whoever's turn it is. */
    active: boolean;
    /** The veil over the dots: it is the other player's turn, so this screen cannot tap. */
    waiting: boolean;
}

/**
 * The border says "a game is on" and the veil says "you cannot tap now"; whose turn it is is shown by
 * the avatar ring. So the border stays for the whole round, and only the veil comes and goes. A
 * shared playground (Local) never has a veil. The veil follows the displayed turn, so the handoff
 * pause keeps the adder's board live for a moment.
 */
export function playgroundState(snapshot: Snapshot, me: number | null): PlaygroundState {
    if (snapshot.state.phase === "ended") return { active: false, waiting: false };
    if (me === null) return { active: true, waiting: false };
    return { active: true, waiting: displayedActivePlayer(snapshot) !== me };
}