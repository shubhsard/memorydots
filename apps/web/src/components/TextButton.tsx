import type { ReactNode } from "react";

interface TextButtonProps {
    onClick: () => void;
    children: ReactNode;
}

// Blue underlined text: the underline shows it is clickable without relying on colour.
export default function TextButton({ onClick, children }: TextButtonProps) {
    return (
        <button type="button" onClick={onClick} className="px-1 py-1 text-blue-500 underline underline-offset-4">
            {children}
        </button>
    );
}