import type { ReactNode } from "react";
import { BORDER_BLUE, BORDER_FADE_MS, BORDER_GREY } from "../game/config";
import type { BorderState } from "../game/viewer";

interface BoardAreaProps {
    /** The border: blue on your turn, grey on the opponent's, none when no round is on. */
    border?: BorderState;
    children: ReactNode;
}

const BORDER_COLOUR: Record<BorderState, string> = {
    blue: BORDER_BLUE,
    grey: BORDER_GREY,
    none: "transparent",
};

// Takes all the height left over by the avatars and the guide bar, and draws the board as the
// largest square that fits both that height and the width (cqw/cqh are the size of this area),
// capped at 20rem so the dots stay close together. The page therefore never needs to scroll.
// min-h-60 is a floor: on an extremely short screen the page scrolls rather than shrinking the board further.
// The border never disappears during a round: it only crossfades between blue and grey over
// BORDER_FADE_MS, so a change of turn is smooth. Nothing covers the dots.
export default function BoardArea({ border = "none", children }: BoardAreaProps) {
    return (
        <div className="min-h-60 flex-1 [container-type:size]">
            <div className="flex h-full items-center justify-center">
                <div
                    className="rounded-2xl border-2 p-1.5 transition-colors ease-in-out motion-reduce:transition-none"
                    style={{
                        width: "min(100cqw, 100cqh, 20rem)",
                        borderColor: BORDER_COLOUR[border],
                        transitionDuration: `${BORDER_FADE_MS}ms`,
                    }}
                >
                    {children}
                </div>
            </div>
        </div>
    );
}