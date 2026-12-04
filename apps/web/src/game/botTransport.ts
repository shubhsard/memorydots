import type { GameEvent } from "@memorydots/engine";
import { botNextTap, botTapDelayMs, replayRhythmMs } from "./bot";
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
 * Whenever it is the bot's turn (and no handoff is running), it waits botTapDelayMs and then taps
 * what botNextTap says. Every tap is a separate wait, and each tap is sent through the inner
 * transport like anyone else's, so the UI sees it as a normal snapshot.
 *
 * Pacing copies the player: it times the player's replay taps (they pass through send), and the
 * bot replays at the median gap of the last replay it could measure. That pace is kept until a newer
 * one is measured, including across rematches. Before that it uses a default.
 */
export class BotTransport implements GameTransport {
    private readonly inner: GameTransport;
    private readonly botPlayer: number;
    private readonly random: Random;
    private readonly now: () => number;
    private readonly unsubscribe: () => void;
    private timer: Timer | null = null;
    private timerKey: string | null = null;
    private closed = false;
    private replayTapTimes: number[] = []; // the player's correct replay taps in their current turn
    private rhythmMs: number | null = null; // the pace measured from their last replay with a gap

    constructor(
        inner: GameTransport,
        botPlayer = BOT_PLAYER_INDEX,
        random: Random = Math.random,
        now: () => number = () => Date.now()
    ) {
        this.inner = inner;
        this.botPlayer = botPlayer;
        this.random = random;
        this.now = now;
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
        this.learnPace(event);
    }

    rematch(): void {
        if (this.closed) return;
        this.replayTapTimes = []; // a replay abandoned when the last round ended must not leak into the next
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
        this.timer = setTimeout(() => this.tapNow(key), botTapDelayMs(snapshot.state, this.rhythmMs));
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

    // Times the player's accepted replay taps, and measures their pace when they add their dot.
    // A rejected tap is not a replay tap, so it never counts.
    private learnPace(event: GameEvent): void {
        if (event.type !== "tap") return;
        const kind = this.inner.getSnapshot().outcome?.kind;
        if (kind === "replay_correct" || kind === "replay_finished") {
            this.replayTapTimes.push(this.now());
        } else if (kind === "dot_added") {
            this.rhythmMs = replayRhythmMs(this.replayTapTimes) ?? this.rhythmMs;
            this.replayTapTimes = [];
        }
    }

    private cancel(): void {
        if (this.timer !== null) {
            clearTimeout(this.timer);
            this.timer = null;
        }
        this.timerKey = null;
    }
}