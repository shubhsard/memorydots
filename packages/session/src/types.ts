import type { EngineConfig, GameState, Outcome } from "@memorydots/engine";

// What one moment of a round looks like, as the host (the browser for Local and Bot, the server for
// Remote) hands it to a screen. Shared, so the server and every screen agree on the shape.

/** When the active player's stall timer fires, so the UI can draw the countdown. */
export interface Clock {
    /** Epoch ms when the visible countdown starts (the idle limit has passed). */
    countdownStartsAt: number;
    /** Epoch ms when the active player stalls out and loses. */
    stallsOutAt: number;
}

/**
 * The short pause after a dot is added. The engine has already passed the turn, but for this
 * moment the screen keeps showing the adder as the active player while the new dot is highlighted.
 * The next player's turn and stall clock begin when it ends.
 */
export interface Handoff {
    fromPlayer: number; // who added the dot
    dot: number;        // the dot that was just added
    endsAt: number;     // epoch ms
}

/** Everything the UI needs to render one moment of a round. */
export interface Snapshot {
    config: EngineConfig;
    state: GameState;
    /** What the last event did (e.g. "dot_added", "rejected"); null before any event. */
    outcome: Outcome | null;
    /** null during a handoff and once the round has ended. */
    clock: Clock | null;
    /**
     * The tap that produced this snapshot (accepted or rejected); null for other events
     * and for a fresh round. Lets every screen, including the waiting player's, show which dot was tapped.
     */
    lastTap: { player: number; dot: number } | null;
    /** Set while a newly added dot is being shown off; nobody can tap until it ends. */
    handoff: Handoff | null;
    /** 1 for the first round, +1 for every rematch. */
    roundNumber: number;
}
