import { dotLabel } from "../game/boardModel";
import { MARK_FADE_MS, TAP_FADE_MS, TAP_MARK_FADE_MS } from "../game/config";
import { shadeColor } from "../game/shade";
import type { DotMark, DotTone, DotView } from "../game/boardModel";

// The text colour is the colour of the marks on that dot. On a white dot the marks are a dark blue
// (blue-600, about 5:1), so they read as part of the game without drawing the eye; on coloured dots they are white.
const TONE: Record<DotTone, string> = {
    idle: "bg-white text-blue-600",
    dim: "bg-white/40 text-white",
    tapped: "text-blue-900", // dark navy numbers read on every shade; the background is the resting shade, set inline
    blue: "bg-blue-500 text-white",
    red: "bg-red-600 text-white",
};

// Marks are text, so meaning never depends on colour alone. Every mark sits in its own layer on top
// of the others and only its opacity changes, so one mark fades out while the next fades in and no
// dot ever flips abruptly. The cross answers a tap, so it is quicker.
const MARKS: { mark: Exclude<DotMark, "none">; glyph: string; fadeMs: number }[] = [
    { mark: "cross", glyph: "✕", fadeMs: TAP_MARK_FADE_MS },
    { mark: "ask", glyph: "?", fadeMs: MARK_FADE_MS },
    { mark: "plus", glyph: "+", fadeMs: MARK_FADE_MS },
];

interface BoardProps {
    dots: DotView[];
    columns: number;
    onTap: (dot: number) => void;
}

// Each button is a whole grid cell, so a loose tap near a dot still counts. The visible dot is
// 72% of the cell, never more than 2.625rem (42px, three quarters of an avatar).
export default function Board({ dots, columns, onTap }: BoardProps) {
    return (
        <div
            role="group"
            aria-label="Dot board"
            className="grid w-full select-none"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
            {dots.map((view) => (
                <button
                    key={view.dot}
                    type="button"
                    disabled={!view.tappable}
                    aria-label={dotLabel(view, columns)}
                    onClick={() => onTap(view.dot)}
                    className="group flex aspect-square items-center justify-center focus-visible:outline-none disabled:cursor-default"
                >
                    <span
                        className={[
                            "relative flex aspect-square w-[min(72%,2.625rem)] items-center justify-center rounded-full text-xl font-bold transition-[color,background-color,box-shadow] motion-reduce:transition-none",
                            "group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-blue-500",
                            TONE[view.tone],
                            view.tappable ? "group-active:bg-blue-500 group-active:text-white" : "",
                            // The tap animation starts from full blue and ends on the resting shade set below.
                            view.tone === "tapped" ? "dot-tapped" : "",
                            // The ring marks the dot just added: the turn is over.
                            view.added ? "ring-[3px] ring-blue-500 ring-offset-2 ring-offset-black" : "",
                        ].join(" ")}
                        style={
                            view.tone === "tapped"
                                ? { backgroundColor: shadeColor(view.shade ?? 0), animationDuration: `${TAP_FADE_MS}ms` }
                                : undefined
                        }
                    >
                        {view.number !== undefined && (
                            <span
                                aria-hidden="true"
                                className="absolute inset-0 flex items-center justify-center tabular-nums"
                            >
                                {view.number}
                            </span>
                        )}
                        {MARKS.map(({ mark, glyph, fadeMs }) => (
                            <span
                                key={mark}
                                aria-hidden="true"
                                className={`absolute inset-0 flex items-center justify-center transition-opacity motion-reduce:transition-none ${view.mark === mark ? "opacity-100" : "opacity-0"}`}
                                style={{ transitionDuration: `${fadeMs}ms` }}
                            >
                                {glyph}
                            </span>
                        ))}
                    </span>
                </button>
            ))}
        </div>
    );
}