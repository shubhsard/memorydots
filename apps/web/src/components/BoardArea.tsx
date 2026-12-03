import type { ReactNode } from "react";
import { TURN_FADE_MS } from "../game/config";

interface BoardAreaProps {
    /** True while it is this screen's turn (or a shared screen's live round): the blue border. */
    active?: boolean;
    /** True while this screen's player waits for the other: a blue overlay on the dots. */
    waiting?: boolean;
    children: ReactNode;
}

// Takes all the height left over by the guide bar and avatars, and draws the board as the
// largest square that fits both that height and the width (cqw/cqh are the size of this area),
// capped at 20rem so the dots stay close together. The page therefore never needs to scroll.
// min-h-60 is a floor: on an extremely short screen the page scrolls rather than shrinking the board further.
// The border and the overlay fade over TURN_FADE_MS instead of switching, so a change of turn is not jerky.
export default function BoardArea({ active = false, waiting = false, children }: BoardAreaProps) {
    const fade = { transitionDuration: `${TURN_FADE_MS}ms` };
    return (
        <div className="min-h-60 flex-1 [container-type:size]">
            <div className="flex h-full items-center justify-center">
                <div
                    className={`relative rounded-2xl border-2 p-1.5 transition-colors motion-reduce:transition-none ${active ? "border-blue-500" : "border-transparent"}`}
                    style={{ width: "min(100cqw, 100cqh, 20rem)", ...fade }}
                >
                    {children}
                    {/* Always in the page, so it can fade in and out. Only a tint: the guide message names
                        whose turn it is, so colour is not the only cue. */}
                    <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-0 rounded-2xl bg-blue-500/30 transition-opacity motion-reduce:transition-none ${waiting ? "opacity-100" : "opacity-0"}`}
                        style={fade}
                    />
                </div>
            </div>
        </div>
    );
}