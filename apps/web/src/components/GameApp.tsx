"use client";

import { useState } from "react";
import type { OpponentKind } from "../game/opponents";
import BotGame from "./BotGame";
import EmptyBoard from "./EmptyBoard";
import LearnRules from "./LearnRules";
import LocalGame from "./LocalGame";

// Single-page shell: no page loads. With no opponent it shows the empty board, or the rules page when the
// player asked to learn how to play; closing the rules or leaving a game goes back to the empty board,
// and unmounting a game also closes its transport.
export default function GameApp() {
    const [opponent, setOpponent] = useState<OpponentKind | null>(null);
    const [learning, setLearning] = useState(false);
    const leave = () => setOpponent(null);

    if (opponent === "local") return <LocalGame onLeave={leave} />;
    if (opponent === "bot") return <BotGame onLeave={leave} />;
    if (learning) return <LearnRules onClose={() => setLearning(false)} />;
    return <EmptyBoard onChoose={setOpponent} onLearn={() => setLearning(true)} />;
}