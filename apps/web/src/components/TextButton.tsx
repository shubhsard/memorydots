import type { ReactNode } from "react";

interface TextButtonProps {
    onClick: () => void;
    children: ReactNode;
}

// Blue underlined text: the underline shows it is clickable without relying on colour.
export default function TextButton({ onClick, children }: TextButtonProps) {
    return (
        <button type="button" onClick={onClick} className="px-2 py-1.5 text-lg text-blue-400 underline underline-offset-4">
            {children}
        </button>
    );
}