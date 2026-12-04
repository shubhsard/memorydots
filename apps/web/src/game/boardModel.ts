import { SHOW_GUESS_MARK } from "./config";
import type { Snapshot } from "./transport";

// Pure mapping from a snapshot to what each dot should look like.
// Follows the spec's dot states: dim (not tappable), white (tappable), green (pressed or flashing),
// tick (correct replay tap), ask (a dot not yet replayed: "which one is it?"), plus (add-phase cue and the
// mark on a newly added dot), cross (wrong tap). Every dot of a live board carries a mark.

export type DotTone = "idle" | "dim" | "green" | "red";
export type DotMark = "none" | "tick" | "ask" | "plus" | "cross";

export interface DotView {
    dot: number;
    tone: DotTone;
    mark: DotMark;
    tappable: boolean;
    /** The dot that was just added: it flashes green and fades. */
    flash?: boolean;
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

/** `guessMark` is injectable for tests; it defaults to the SHOW_GUESS_MARK setting. */
export function getDotViews(snapshot: Snapshot, guessMark: boolean = SHOW_GUESS_MARK): DotView[] {
    const { state, config, outcome, lastTap, handoff } = snapshot;
    const dotCount = config.levels[state.levelIndex].dotCount;
    const ended = state.phase === "ended";

    // Dots already replayed correctly this turn. In the add phase that is the whole sequence.
    const replayed = state.phase === "add" ? state.sequence : state.sequence.slice(0, state.replayIndex);
    const ticked = new Set(replayed);

    // After a wrong tap: the tapped dot shows a red cross and the right dot shows green.
    const wrongTap =
        outcome?.kind === "game_over" &&
            outcome.result.kind === "loss" &&
            outcome.result.reason === "wrong_tap" &&
            lastTap !== null
            ? { wrong: lastTap.dot, correct: state.sequence[state.replayIndex] }
            : null;

    return Array.from({ length: dotCount }, (_, dot): DotView => {
        // The moment after a dot is added: only the new dot stands out, and nothing is tappable yet.
        if (handoff !== null) {
            return dot === handoff.dot
                ? { dot, tone: "green", mark: "plus", tappable: false, flash: true }
                : { dot, tone: "idle", mark: "none", tappable: false };
        }
        if (wrongTap && dot === wrongTap.wrong) return { dot, tone: "red", mark: "cross", tappable: false };
        if (wrongTap && dot === wrongTap.correct) return { dot, tone: "green", mark: "none", tappable: false };
        if (ticked.has(dot)) return { dot, tone: "dim", mark: "tick", tappable: false };
        if (ended) return { dot, tone: "dim", mark: "none", tappable: false };
        if (state.phase === "add") return { dot, tone: "idle", mark: "plus", tappable: true };
        return { dot, tone: "idle", mark: guessMark ? "ask" : "none", tappable: true };
    });
}

/** Screen-reader label: position plus state, since colour alone never carries meaning. */
export function dotLabel(view: DotView, columns: number): string {
    const row = Math.floor(view.dot / columns) + 1;
    const col = (view.dot % columns) + 1;
    const where = `Row ${row}, column ${col}`;
    switch (view.mark) {
        case "tick":
            return `${where}, replayed correctly`;
        case "plus":
            return `${where}, available to add`;
        case "cross":
            return `${where}, wrong tap`;
        default:
            return view.tappable ? where : `${where}, not available`;
    }
}