import type { GameEvent } from "@memorydots/engine";
import type { Clock, Handoff, Snapshot } from "@memorydots/session";

// The boundary between the screen and wherever the game rules run.
// The UI only ever talks to this contract: it never runs the engine itself.
//   Local, Bot, Learn demo: the engine and stall timer run in the browser (LocalTransport).
//   Remote, Random: a WebSocket client; the server runs the engine and the stall clock.

// The snapshot types are shared with the server, so they live in the shared package.
export type { Clock, Handoff, Snapshot };

export interface GameTransport {
    /** The latest snapshot. */
    getSnapshot(): Snapshot;
    /** UI to host: "this player tapped this dot". */
    send(event: GameEvent): void;
    /** Start another round. Ignored unless the current round has ended. */
    rematch(): void;
    /**
     * Host to UI. Calls `callback` once right away with the current snapshot,
     * then again after every change. Returns an unsubscribe function.
     */
    onState(callback: (snapshot: Snapshot) => void): () => void;
    /** Stop timers and drop subscribers. The transport is unusable afterwards. */
    close(): void;
}