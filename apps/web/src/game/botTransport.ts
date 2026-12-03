import type { GameEvent } from "@memorydots/engine";
import { botDelayMs, botNextTap } from "./bot";
import type { Random } from "./bot";
import { BOT_PLAYER_INDEX } from "./config";
import type { GameTransport, Snapshot } from "./transport";

type Listener = (snapshot: Snapshot) => void;
type Timer = ReturnType<typeof setTimeout>;

/**
 * Bot mode. Wraps another GameTransport (in practice a LocalTransport) and plays one seat in it.
 * The UI talks to this exactly as it talks to any transport; the inner transport keeps the
 * engine, the stall clock, the handoff and the rematch rules.
 *
 * Whenever it is the bot's turn (and no handoff is running), it waits botDelayMs and then taps
 * what botNextTap says. Every tap is a separate wait, and each tap is sent through the inner
 * transport like anyone else's, so the UI sees it as a normal snapshot.
 */
export class BotTransport implements GameTransport {
    private readonly inner: GameTransport;
    private readonly botPlayer: number;
    private readonly random: Random;
    private readonly unsubscribe: () => void;
    private timer: Timer | null = null;
    private timerKey: string | null = null;
    private closed = false;

    constructor(inner: GameTransport, botPlayer = BOT_PLAYER_INDEX, random: Random = Math.random) {
        this.inner = inner;
        this.botPlayer = botPlayer;
        this.random = random;
        // Calls back right away, so a bot that moves first starts its wait immediately.
        this.unsubscribe = inner.onState((snapshot) => this.plan(snapshot));
    }

    getSnapshot(): Snapshot {
        return this.inner.getSnapshot();
    }

    /**
     * Events from the screen. The bot's seat is played only by the bot itself, so anything
     * addressed to it from outside is dropped: a screen bug can never tap for the bot.
     * (The stall clock inside the inner transport still times the bot out if it ever stalls.)
     */
    send(event: GameEvent): void {
        if (this.closed || event.player === this.botPlayer) return;
        this.inner.send(event);
    }

    rematch(): void {
        if (this.closed) return;
        this.inner.rematch();
    }

    onState(callback: Listener): () => void {
        return this.inner.onState(callback);
    }

    close(): void {
        this.closed = true;
        this.cancel();
        this.unsubscribe();
        this.inner.close();
    }

    // ---------- internals ----------

    // True when the bot should be tapping: its turn, round still on, no handoff pause.
    private botToMove(snapshot: Snapshot): boolean {
        return (
            !this.closed &&
            snapshot.handoff === null &&
            snapshot.state.phase !== "ended" &&
            snapshot.state.activePlayer === this.botPlayer
        );
    }

    // Identifies one bot tap-to-be. It changes after every tap and every new round.
    private keyOf(snapshot: Snapshot): string {
        const { state, roundNumber } = snapshot;
        return `${roundNumber}:${state.phase}:${state.sequence.length}:${state.replayIndex}`;
    }

    // Runs on every snapshot. Starts the wait for the next bot tap, keeps a wait that is already
    // running for the same tap (so a rejected tap from the screen cannot postpone the bot), and
    // cancels a wait that no longer applies.
    private plan(snapshot: Snapshot): void {
        if (!this.botToMove(snapshot)) {
            this.cancel();
            return;
        }
        const key = this.keyOf(snapshot);
        if (this.timer !== null && this.timerKey === key) return;

        this.cancel();
        this.timerKey = key;
        this.timer = setTimeout(() => this.tapNow(key), botDelayMs(this.random));
    }

    private tapNow(key: string): void {
        this.timer = null;
        this.timerKey = null;

        // Re-check against the latest snapshot: if anything moved on meanwhile, do nothing;
        // the snapshot that moved things on has already planned what comes next.
        const snapshot = this.inner.getSnapshot();
        if (!this.botToMove(snapshot) || this.keyOf(snapshot) !== key) return;

        const dot = botNextTap(snapshot.config, snapshot.state, this.botPlayer, this.random);
        if (dot === null) return;
        this.inner.send({ type: "tap", player: this.botPlayer, dot });
    }

    private cancel(): void {
        if (this.timer !== null) {
            clearTimeout(this.timer);
            this.timer = null;
        }
        this.timerKey = null;
    }
}