import { applyEvent, createGame } from "@memorydots/engine";
import type { EngineConfig, GameEvent } from "@memorydots/engine";
import { handoffMs as handoffMsFor } from "./handoff";
import type { Clock, GameTransport, Snapshot } from "./transport";

type Listener = (snapshot: Snapshot) => void;

/**
 * Runs the engine in the same process as the UI (Local and Bot modes).
 * Also keeps the stall clock (the idle limit plus the visible countdown, after which it sends a
 * `timeout` event for the active player) and the handoff pause after a dot is added, whose length is
 * a number of milliseconds, or a function of the sequence length (the default, see handoff.ts).
 */
export class LocalTransport implements GameTransport {
    private readonly config: EngineConfig;
    private readonly firstPlayer: number;
    private readonly handoffMs: number | ((sequenceLength: number) => number);
    private readonly listeners = new Set<Listener>();
    private snapshot: Snapshot;
    private stallTimer: ReturnType<typeof setTimeout> | null = null;
    private handoffTimer: ReturnType<typeof setTimeout> | null = null;
    private closed = false;

    constructor(
        config: EngineConfig,
        firstPlayer = 0,
        handoffMs: number | ((sequenceLength: number) => number) = handoffMsFor
    ) {
        this.config = config;
        this.firstPlayer = firstPlayer;
        this.handoffMs = handoffMs;
        this.snapshot = {
            config,
            state: createGame(config, firstPlayer),
            outcome: null,
            clock: this.startClock(),
            lastTap: null,
            handoff: null,
            roundNumber: 1,
        };
    }

    getSnapshot(): Snapshot {
        return this.snapshot;
    }

    send(event: GameEvent): void {
        if (this.closed) return;

        const before = this.snapshot.state;
        const lastTap = event.type === "tap" ? { player: event.player, dot: event.dot } : null;

        // During a handoff nobody can act yet. Leaving is always allowed.
        if (this.snapshot.handoff !== null && event.type !== "leave") {
            this.publish({
                ...this.snapshot,
                outcome: { kind: "rejected", reason: "not_your_turn" },
                lastTap,
            });
            return;
        }

        const { state, outcome } = applyEvent(this.config, before, event);

        if (state.phase === "ended") {
            this.stopStallTimer();
            this.stopHandoffTimer();
            this.publish({ ...this.snapshot, state, outcome, clock: null, lastTap, handoff: null });
            return;
        }

        // A dot was added: the turn has passed in the engine, but the screen holds for a moment.
        // The next player's stall clock only starts when the handoff ends.
        if (outcome.kind === "dot_added") {
            this.stopStallTimer();
            this.stopHandoffTimer();
            const handoffLength = typeof this.handoffMs === "number" ? this.handoffMs : this.handoffMs(state.sequence.length);
            this.handoffTimer = setTimeout(() => this.endHandoff(), handoffLength);
            this.publish({
                ...this.snapshot,
                state,
                outcome,
                clock: null,
                lastTap,
                handoff: {
                    fromPlayer: before.activePlayer,
                    dot: outcome.dot,
                    endsAt: Date.now() + handoffLength,
                },
            });
            return;
        }

        // Spec: any tap by the player whose turn it is resets the idle limit.
        // Taps from the other player, and non-tap events, never touch the clock.
        const resetsClock =
            event.type === "tap" && event.player === before.activePlayer && before.phase !== "ended";
        const clock = resetsClock ? this.startClock() : this.snapshot.clock;

        this.publish({ ...this.snapshot, state, outcome, clock, lastTap });
    }

    rematch(): void {
        if (this.closed || this.snapshot.state.phase !== "ended") return;

        // Spec: the starter alternates each round.
        const roundNumber = this.snapshot.roundNumber + 1;
        const starter = (this.firstPlayer + roundNumber - 1) % this.config.playerCount;

        this.publish({
            config: this.config,
            state: createGame(this.config, starter),
            outcome: null,
            clock: this.startClock(),
            lastTap: null,
            handoff: null,
            roundNumber,
        });
    }

    onState(callback: Listener): () => void {
        this.listeners.add(callback);
        callback(this.snapshot);
        return () => {
            this.listeners.delete(callback);
        };
    }

    close(): void {
        this.closed = true;
        this.stopStallTimer();
        this.stopHandoffTimer();
        this.listeners.clear();
    }

    // ---------- internals ----------

    private publish(snapshot: Snapshot): void {
        this.snapshot = snapshot;
        for (const listener of [...this.listeners]) listener(snapshot);
    }

    private endHandoff(): void {
        this.handoffTimer = null;
        if (this.closed || this.snapshot.state.phase === "ended") return;
        this.publish({ ...this.snapshot, handoff: null, clock: this.startClock() });
    }

    // (Re)starts the stall timer for whoever is active now and returns its clock.
    private startClock(): Clock {
        this.stopStallTimer();
        const { idleMs, countdownMs } = this.config;
        const now = Date.now();
        this.stallTimer = setTimeout(() => {
            this.stallTimer = null;
            this.send({ type: "timeout", player: this.snapshot.state.activePlayer });
        }, idleMs + countdownMs);
        return { countdownStartsAt: now + idleMs, stallsOutAt: now + idleMs + countdownMs };
    }

    private stopStallTimer(): void {
        if (this.stallTimer !== null) {
            clearTimeout(this.stallTimer);
            this.stallTimer = null;
        }
    }

    private stopHandoffTimer(): void {
        if (this.handoffTimer !== null) {
            clearTimeout(this.handoffTimer);
            this.handoffTimer = null;
        }
    }
}