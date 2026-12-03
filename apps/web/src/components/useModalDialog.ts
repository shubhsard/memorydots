import { useEffect, useRef } from "react";

/**
 * Opens a native <dialog> as a modal as soon as it mounts, and puts the first focus on the dialog
 * itself rather than on its first button. Otherwise the browser rings that button and it looks
 * preselected. Tab still moves to the first control, and Escape still closes the dialog.
 * Attach the returned ref to the <dialog>, give it tabIndex={-1}, and render it only while it should be open.
 */
export function useModalDialog() {
    const ref = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = ref.current;
        if (!dialog) return;
        if (!dialog.open) dialog.showModal();
        dialog.focus();
    }, []);

    return ref;
}