"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { GameEvent } from "@memorydots/engine";
import type { GameTransport } from "./transport";

/** Connects a React component to any GameTransport (Local now, Remote later). */
export function useGame(transport: GameTransport) {
    const snapshot = useSyncExternalStore(
        (onChange) => transport.onState(() => onChange()),
        () => transport.getSnapshot(),
        () => transport.getSnapshot()
    );

    const send = useCallback((event: GameEvent) => transport.send(event), [transport]);
    const rematch = useCallback(() => transport.rematch(), [transport]);

    return { snapshot, send, rematch };
}