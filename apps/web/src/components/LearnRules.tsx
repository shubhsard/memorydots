"use client";

import { useEffect, useRef } from "react";
import TextButton from "./TextButton";

interface LearnRulesProps {
    /** Returns to the landing screen. Both Close (top) and Back (bottom) do this. */
    onClose: () => void;
}

// The rules page: a title, the rules, Close at the top and Back at the bottom. It replaces the landing screen
// like any other screen of this single-page app. It is meant to fit a small phone without scrolling; if the
// text is larger than the screen, only the rules scroll, and Close and Back stay where they are.
export default function LearnRules({ onClose }: LearnRulesProps) {
    const title = useRef<HTMLHeadingElement>(null);

    // The title takes the first focus, so a screen reader starts at "How to play" and no button looks preselected.
    useEffect(() => {
        title.current?.focus();
    }, []);

    // Escape closes the page, like it closes a dialog.
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);

    return (
        <section aria-labelledby="rules-title" className="flex min-h-0 flex-1 flex-col">
            <div className="flex shrink-0 justify-end">
                <TextButton onClick={onClose}>Close</TextButton>
            </div>

            <h2 id="rules-title" ref={title} tabIndex={-1} className="shrink-0 pb-3 text-center text-2xl font-semibold">
                How to play
            </h2>

            <div className="min-h-0 flex-1 overflow-y-auto text-lg leading-7">
                <p className="text-white/70">The rules are coming next.</p>
            </div>

            <div className="flex shrink-0 justify-center pt-3">
                <TextButton onClick={onClose}>Back</TextButton>
            </div>
        </section>
    );
}