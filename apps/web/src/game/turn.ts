import type { Snapshot } from "./transport";

/**
 * Whose turn the screen should show. During a handoff the engine has already passed the turn,
 * but the adder stays highlighted until the new dot has had its moment.
 */
export function displayedActivePlayer(snapshot: Snapshot): number {
    return snapshot.handoff !== null ? snapshot.handoff.fromPlayer : snapshot.state.activePlayer;
}