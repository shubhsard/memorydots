// Shown only on a short, touch-screen landscape view (a phone held sideways), where the board
// cannot be fully visible. The display rule lives in globals.css (.rotate-notice); while it is
// display:none the text is also hidden from screen readers.
export default function RotateNotice() {
    return (
        <div className="rotate-notice fixed inset-0 z-50 flex-col items-center justify-center gap-4 bg-black p-6 text-center text-white">
            <svg viewBox="0 0 24 24" className="h-12 w-12" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <rect x="7" y="2" width="10" height="20" rx="2" />
                <path d="M11 19h2" strokeLinecap="round" />
            </svg>
            <p className="text-lg font-semibold">Turn your phone upright to play</p>
        </div>
    );
}