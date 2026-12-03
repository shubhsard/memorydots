import type { ReactNode } from "react";

interface GuideBarProps {
    message: string;
    /** A quiet line under the message, such as "Reached 14 of 25". Empty until there is something to say. */
    detail?: string | null;
    /** Text links such as Rematch and Leave. */
    children?: ReactNode;
}

// The message box always has room for two lines, the detail line and the links row always exist,
// so the board never changes size when a longer message, a detail or a new link appears.
export default function GuideBar({ message, detail = null, children }: GuideBarProps) {
    return (
        <div className="text-center">
            {/* role="status" makes this a polite live region, so screen readers announce each change. */}
            <div role="status">
                <p className="flex min-h-12 items-center justify-center text-lg leading-6">{message}</p>
                <p className="min-h-6 text-base leading-6 text-white/70">{detail}</p>
            </div>
            <div className="flex min-h-10 items-center justify-center gap-6">{children}</div>
        </div>
    );
}