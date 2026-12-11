import { applyEvent, createGame } from "@memorydots/engine";
import type { EngineConfig, GameEvent } from "@memorydots/engine";
import { HANDOFF_MS } from "./handoff";
import type { Clock, Snapshot } from "./types";

type Listener = (snapshot: Snapshot) => void;

/**
 * One round at a time of the game, with the clocks: the engine plus the stall clock (the idle limit plus
 * the visible countdown, after which it sends a `timeout` event for the active player) and the handoff
 * pause after a dot is added (see handoff.ts). It has no UI and no network, and it reads the global
 * `setTimeout` and `Date.now`. The browser runs one for Local and Bot modes (as `LocalTransport`) and the
 * Remote server runs one per room. Its methods match the UI's `GameTransport` interface.
 */
export class GameSession {
    private readonly config: EngineConfig;
    private readonly firstPlayer: number;
    private readonly handoffMs: number;
    private readonly listeners = new Set<Listener>();
    private snapshot: Snapshot;
    private stallTimer: ReturnType<typeof setTimeout> | null = null;
    private handoffTimer: ReturnType<typeof setTimeout> | null = null;
    private closed = false;

    constructor(config: EngineConfig, firstPlayer = 0, handoffMs = HANDOFF_MS) {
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
            this.handoffTimer = setTimeout(() => this.endHandoff(), this.handoffMs);
            this.publish({
                ...this.snapshot,
                state,
                outcome,
                clock: null,
                lastTap,
                handoff: {
                    fromPlayer: before.activePlayer,
                    dot: outcome.dot,
                    endsAt: Date.now() + this.handoffMs,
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