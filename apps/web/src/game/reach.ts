import type { Snapshot } from "./transport";

/**
 * The reach marker: how far a round got, shown under the result message once a round has ended.
 * "Reached" is the number of dots in the sequence at the moment the round ended, out of the
 * level's dots. A player who forgets at a sequence of 14 gives "Reached 14 of 25"; Perfect Recall
 * gives "Reached 25 of 25". Nothing is stored: it is only a number to beat on the rematch.
 * Returns null while the round is live, so the sequence length is never revealed mid-game.
 */
export function reachMessage(snapshot: Snapshot): string | null {
    const { state, config } = snapshot;
    if (state.phase !== "ended") return null;
    const dotCount = config.levels[state.levelIndex].dotCount;
    return `Reached ${state.sequence.length} of ${dotCount}`;
}