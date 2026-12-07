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

            {/* Short sentences in the simplest words. Line 4 is there because the ring on the new dot is how a
                player knows their turn is over; the last line is the honour-system line (spec section 10). */}
            <div className="min-h-0 flex-1 overflow-y-auto text-lg leading-7">
                <ol className="list-decimal space-y-2 pl-6 marker:text-white/70">
                    <li>Take turns with your opponent on the 25 dots.</li>
                    <li>The first player starts by tapping any one dot.</li>
                    <li>Every turn after that: tap the dots so far in the same order, then add one new dot.</li>
                    <li>Tapped dots turn blue. A ring around your new dot means your turn is over.</li>
                    <li>A wrong tap, or taking longer than 20 seconds, loses the round. Get through all 25 dots and you both win.</li>
                    <li>Remember where the dots are. Please don&apos;t write them down.</li>
                </ol>
            </div>

            <div className="flex shrink-0 justify-center pt-3">
                <TextButton onClick={onClose}>Back</TextButton>
            </div>
        </section>
    );
}