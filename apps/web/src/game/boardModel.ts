import { SHOW_GUESS_MARK } from "./config";
import { restShade } from "./shade";
import type { Snapshot } from "./transport";

// Pure mapping from a snapshot to what each dot should look like.
// Follows the spec's dot states: dim (not tappable), white (tappable), tapped (a dot already tapped this
// turn, in a resting shade of blue), blue (the right dot, revealed after a wrong tap), red (the wrong dot).
// Marks: ask (a dot not yet replayed: "which one is it?"), plus (add-phase cue), cross (wrong tap).
// Every untapped dot of a live board carries a mark; a tapped dot has none, so state is never colour alone.

export type DotTone = "idle" | "dim" | "tapped" | "blue" | "red";
export type DotMark = "none" | "ask" | "plus" | "cross";

export interface DotView {
    dot: number;
    tone: DotTone;
    mark: DotMark;
    tappable: boolean;
    /** For a tapped dot: how deep its resting blue is, from 0 (white) to 1 (full blue). See shade.ts. */
    shade?: number;
    /** For a tapped dot: its place in the sequence, 1 for the first. A screen may choose not to show it. */
    number?: number;
    /** The dot that was just added: it is ringed, so the player can see their turn is over. */
    added?: boolean;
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

    // Dots already tapped this turn. In the add phase that is the whole sequence; after the add, too.
    const tappedDots = handoff !== null || state.phase === "add" ? state.sequence : state.sequence.slice(0, state.replayIndex);
    const tapped = new Set(tappedDots);

    // How many dots this turn covers, the one still to be added included. The turn's length does not
    // change between its first tap and the handoff, so the shades never jump when the dot is added.
    const turnLength = handoff !== null ? state.sequence.length : state.sequence.length + 1;
    const tappedView = (dot: number, extra: Partial<DotView> = {}): DotView => {
        const place = state.sequence.indexOf(dot);
        return {
            dot,
            tone: "tapped",
            mark: "none",
            tappable: false,
            shade: restShade(place, turnLength),
            number: place + 1,
            ...extra,
        };
    };

    // After a wrong tap: the tapped dot shows a red cross and the right dot shows blue.
    const wrongTap =
        outcome?.kind === "game_over" &&
            outcome.result.kind === "loss" &&
            outcome.result.reason === "wrong_tap" &&
            lastTap !== null
            ? { wrong: lastTap.dot, correct: state.sequence[state.replayIndex] }
            : null;

    return Array.from({ length: dotCount }, (_, dot): DotView => {
        // The moment after a dot is added: the dots tapped this turn keep their shades, the new dot is ringed,
        // and nothing is tappable yet.
        if (handoff !== null) {
            if (dot === handoff.dot) return tappedView(dot, { added: true });
            return tapped.has(dot) ? tappedView(dot) : { dot, tone: "idle", mark: "none", tappable: false };
        }
        if (wrongTap && dot === wrongTap.wrong) return { dot, tone: "red", mark: "cross", tappable: false };
        if (wrongTap && dot === wrongTap.correct) return { dot, tone: "blue", mark: "none", tappable: false };
        if (tapped.has(dot)) return tappedView(dot);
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
    const numbered = view.number !== undefined ? `, number ${view.number}` : "";
    if (view.added) return `${where}${numbered}, the new dot`;
    if (view.tone === "tapped") return `${where}${numbered}, replayed correctly`;
    switch (view.mark) {
        case "plus":
            return `${where}, available to add`;
        case "cross":
            return `${where}, wrong tap`;
        default:
            return view.tappable ? where : `${where}, not available`;
    }
}