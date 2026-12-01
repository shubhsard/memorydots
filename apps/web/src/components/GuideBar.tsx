import type { ReactNode } from "react";

interface GuideBarProps {
    message: string;
    /** Text links such as Rematch and Leave. */
    children?: ReactNode;
}

// The message box always has room for two lines and the links row always exists, so the board
// never changes size when a longer message or a new link appears.
export default function GuideBar({ message, children }: GuideBarProps) {
    return (
        <div className="text-center">
            {/* role="status" makes this a polite live region, so screen readers announce each change. */}
            <p role="status" className="flex min-h-12 items-center justify-center text-lg leading-6">
                {message}
            </p>
            <div className="flex min-h-10 items-center justify-center gap-6">{children}</div>
        </div>
    );
}