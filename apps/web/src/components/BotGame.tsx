"use client";

import { useEffect, useState } from "react";
import { BOT_HUMAN_INDEX, BOT_PLAYERS, LOCAL_CONFIG } from "../game/config";
import { BotTransport } from "../game/botTransport";
import { LocalTransport } from "../game/localTransport";
import type { GameTransport } from "../game/transport";
import GameView from "./GameView";

// Creates the in-browser transport for Bot mode (a LocalTransport with the bot playing the second
// seat) and cleans it up on unmount; closing the bot also closes the transport inside it.
// (Created in an effect so React Strict Mode's mount/unmount/mount cycle gets a fresh transport.)
export default function BotGame({ onLeave }: { onLeave: () => void }) {
    const [transport, setTransport] = useState<GameTransport | null>(null);

    useEffect(() => {
        const t = new BotTransport(new LocalTransport(LOCAL_CONFIG));
        setTransport(t);
        return () => t.close();
    }, []);

    return transport ? (
        <GameView transport={transport} players={BOT_PLAYERS} me={BOT_HUMAN_INDEX} onLeave={onLeave} />
    ) : null;
}