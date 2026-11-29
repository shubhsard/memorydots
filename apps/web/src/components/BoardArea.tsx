import type { ReactNode } from "react";

interface BoardAreaProps {
    /** True while a round is live: the playground gets the blue border. */
    active?: boolean;
    children: ReactNode;
}

// Takes all the height left over by the guide bar and avatars, and draws the board as the
// largest square that fits both that height and the width (cqw/cqh are the size of this area),
// capped at 20rem so the dots stay close together. The page therefore never needs to scroll.
// min-h-60 is a floor: on an extremely short screen the page scrolls rather than shrinking the board further.
export default function BoardArea({ active = false, children }: BoardAreaProps) {
    return (
        <div className="min-h-60 flex-1 [container-type:size]">
            <div className="flex h-full items-center justify-center">
                <div
                    className={`rounded-2xl border-2 p-1.5 ${active ? "border-blue-500" : "border-transparent"}`}
                    style={{ width: "min(100cqw, 100cqh, 20rem)" }}
                >
                    {children}
                </div>
            </div>
        </div>
    );
}