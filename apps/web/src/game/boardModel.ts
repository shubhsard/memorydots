import { releaseDelayMs } from "./handoff";
import type { Snapshot } from "./transport";

// Pure mapping from a snapshot to what each dot should look like.
// Follows the spec's dot states: dim (not tappable), white (tappable), tapped (a dot already tapped this
// turn, in one steady blue), blue (the right dot, revealed after a wrong tap), red (the wrong dot).
// The only mark left is the cross on a wrong tap. A tapped dot is blue, the new dot has its ring, and the guide
// message says what to do. There are no numbers: players remember the sequence by where the dots are.

export type DotTone = "idle" | "dim" | "tapped" | "blue" | "red";
export type DotMark = "none" | "cross";

export interface DotView {
    dot: number;
    tone: DotTone;
    mark: DotMark;
    tappable: boolean;
    /** The dot that was just added: it is ringed, so the player can see their turn is over. */
    added?: boolean;
    /** During the pause after a dot is added: when this dot starts fading to white, in ms from the pause's start. */
    releaseDelay?: number;
    /** The right dot, shown after a wrong tap: it is ringed, so it stands out from the dots already tapped. */
    revealed?: boolean;
    /** An untapped dot the player may choose from, in the add phase. Not shown: it only feeds the screen-reader label. */
    addable?: boolean;
}

/** Columns for a roughly square grid: 25 dots -> 5 columns, 9 -> 3, 4 -> 2. */
export function getColumns(dotCount: number): number {
    return Math.ceil(Math.sqrt(dotCount));
}

/** The board before an opponent is added: every dot dim and untappable. */
export function getIdleDotViews(dotCount: number): DotView[] {
    return Array.from({ length: dotCount }, (_, dot): DotView => ({
        dot,
        tone: "dim",
        mark: "none",
        tappable: false,
    }));
}

export function getDotViews(snapshot: Snapshot): DotView[] {
    const { state, config, outcome, lastTap, handoff } = snapshot;
    const dotCount = config.levels[state.levelIndex].dotCount;
    const ended = state.phase === "ended";

    // Dots already tapped this turn. In the add phase that is the whole sequence; after the add, too.
    const tappedDots = handoff !== null || state.phase === "add" ? state.sequence : state.sequence.slice(0, state.replayIndex);
    const tapped = new Set(tappedDots);

    // How many dots the sequence has, for the order in which they fade at the end of the turn.
    const turnLength = handoff !== null ? state.sequence.length : state.sequence.length + 1;
    const tappedView = (dot: number, extra: Partial<DotView> = {}): DotView => ({
        dot,
        tone: "tapped",
        mark: "none",
        tappable: false,
        ...extra,
    });

    // After a wrong tap: the tapped dot shows a red cross and the right dot shows blue.
    const wrongTap =
        outcome?.kind === "game_over" &&
            outcome.result.kind === "loss" &&
            outcome.result.reason === "wrong_tap" &&
            lastTap !== null
            ? { wrong: lastTap.dot, correct: state.sequence[state.replayIndex] }
            : null;

    return Array.from({ length: dotCount }, (_, dot): DotView => {
        // The moment after a dot is added: the dots tapped this turn stay blue, the new dot is ringed,
        // and nothing is tappable yet.
        // Then they fade to white one by one, in the order of the sequence, the new dot last.
        if (handoff !== null) {
            if (!tapped.has(dot)) return { dot, tone: "idle", mark: "none", tappable: false };
            const releaseDelay = releaseDelayMs(state.sequence.indexOf(dot) + 1, turnLength);
            return tappedView(dot, dot === handoff.dot ? { releaseDelay, added: true } : { releaseDelay });
        }
        if (wrongTap && dot === wrongTap.wrong) return { dot, tone: "red", mark: "cross", tappable: false };
        if (wrongTap && dot === wrongTap.correct) return { dot, tone: "blue", mark: "none", tappable: false, revealed: true };
        if (tapped.has(dot)) return tappedView(dot);
        if (ended) return { dot, tone: "dim", mark: "none", tappable: false };
        if (state.phase === "add") return { dot, tone: "idle", mark: "none", tappable: true, addable: true };
        return { dot, tone: "idle", mark: "none", tappable: true };
    });
}

/** Screen-reader label: position plus state, since colour alone never carries meaning. */
export function dotLabel(view: DotView, columns: number): string {
    const row = Math.floor(view.dot / columns) + 1;
    const col = (view.dot % columns) + 1;
    const where = `Row ${row}, column ${col}`;
    if (view.added) return `${where}, the new dot`;
    if (view.revealed) return `${where}, the right dot`;
    if (view.tone === "tapped") return `${where}, replayed correctly`;
    if (view.mark === "cross") return `${where}, wrong tap`;
    if (view.addable && view.tappable) return `${where}, available to add`;
    return view.tappable ? where : `${where}, not available`;
}