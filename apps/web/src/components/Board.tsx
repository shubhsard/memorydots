import { dotLabel } from "../game/boardModel";
import { HANDOFF_MS } from "../game/config";
import type { DotMark, DotTone, DotView } from "../game/boardModel";

const TONE: Record<DotTone, string> = {
    idle: "bg-white text-black",
    dim: "bg-white/40 text-white",
    green: "bg-green-500 text-black",
    red: "bg-red-600 text-white",
};

// Marks are text, so meaning never depends on colour alone.
const MARK: Record<DotMark, string> = { none: "", tick: "✓", plus: "+", cross: "✕" };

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
                            "flex aspect-square w-[min(72%,2.625rem)] items-center justify-center rounded-full text-xl font-bold transition-colors motion-reduce:transition-none",
                            "group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-blue-500",
                            TONE[view.tone],
                            view.tappable ? "group-active:bg-green-500" : "",
                            view.flash ? "dot-flash" : "",
                        ].join(" ")}
                        style={view.flash ? { animationDuration: `${HANDOFF_MS}ms` } : undefined}
                    >
                        <span
                            aria-hidden="true"
                            className={view.flash ? "dot-flash-mark" : undefined}
                            style={view.flash ? { animationDuration: `${HANDOFF_MS}ms` } : undefined}
                        >
                            {MARK[view.mark]}
                        </span>
                    </span>
                </button>
            ))}
        </div>
    );
}