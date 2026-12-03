"use client";

import { useEffect, useState } from "react";
import { LOCAL_CONFIG, LOCAL_PLAYERS } from "../game/config";
import { LocalTransport } from "../game/localTransport";
import type { GameTransport } from "../game/transport";
import GameView from "./GameView";

// Creates the in-browser transport for Local mode and cleans it up on unmount.
// (Created in an effect so React Strict Mode's mount/unmount/mount cycle gets a fresh transport.)
// Two people share this screen, so there is no "me".
export default function LocalGame({ onLeave }: { onLeave: () => void }) {
    const [transport, setTransport] = useState<GameTransport | null>(null);

    useEffect(() => {
        const t = new LocalTransport(LOCAL_CONFIG);
        setTransport(t);
        return () => t.close();
    }, []);

    return transport ? (
        <GameView transport={transport} players={LOCAL_PLAYERS} me={null} onLeave={onLeave} />
    ) : null;
}