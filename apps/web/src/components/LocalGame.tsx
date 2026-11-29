"use client";

import { useEffect, useState } from "react";
import { getColumns, getDotViews } from "../game/boardModel";
import { LOCAL_CONFIG, LOCAL_PLAYERS } from "../game/config";
import { guideMessage } from "../game/guide";
import { LocalTransport } from "../game/localTransport";
import { avatarOutcome, resultMessage } from "../game/result";
import type { GameTransport } from "../game/transport";
import { displayedActivePlayer } from "../game/turn";
import { useCountdown } from "../game/useCountdown";
import { useGame } from "../game/useGame";
import { useResultStage } from "../game/useResultStage";
import Avatar from "./Avatar";
import Board from "./Board";
import BoardArea from "./BoardArea";
import GuideBar from "./GuideBar";
import LeaveDialog from "./LeaveDialog";
import TextButton from "./TextButton";

// Creates the in-browser transport for Local mode and cleans it up on unmount.
// (Created in an effect so React Strict Mode's mount/unmount/mount cycle gets a fresh transport.)
export default function LocalGame({ onLeave }: { onLeave: () => void }) {
    const [transport, setTransport] = useState<GameTransport | null>(null);

    useEffect(() => {
        const t = new LocalTransport(LOCAL_CONFIG);
        setTransport(t);
        return () => t.close();
    }, []);

    return transport ? <GameView transport={transport} onLeave={onLeave} /> : null;
}

// Works with any GameTransport: it never knows where the rules run.
function GameView({ transport, onLeave }: { transport: GameTransport; onLeave: () => void }) {
    const { snapshot, send, rematch } = useGame(transport);
    const { state } = snapshot;
    const secondsLeft = useCountdown(snapshot.clock);
    const [confirmingLeave, setConfirmingLeave] = useState(false);

    const dots = getDotViews(snapshot);
    const shownActive = displayedActivePlayer(snapshot);
    const columns = getColumns(dots.length);
    const ended = state.phase === "ended";

    // After a wrong tap the board first reveals the right dot; then the result is declared,
    // and only after that can a rematch be requested.
    const stage = useResultStage(snapshot);
    const resultDeclared = stage === "result" || stage === "rematch";
    const message =
        resultDeclared && state.result !== null
            ? resultMessage(state.result, LOCAL_PLAYERS)
            : guideMessage(snapshot, LOCAL_PLAYERS);

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-3">
            {/* The active player's playground has a blue border. Local mode has one shared playground. */}
            <BoardArea active={!ended}>
                <Board
                    dots={dots}
                    columns={columns}
                    onTap={(dot) => send({ type: "tap", player: state.activePlayer, dot })}
                />
            </BoardArea>

            {/* Leaving counts as a loss; in Local mode it returns to the empty board. */}
            <GuideBar message={message}>
                {stage === "rematch" && <TextButton onClick={rematch}>Rematch</TextButton>}
                <TextButton onClick={() => setConfirmingLeave(true)}>Leave</TextButton>
            </GuideBar>

            {/* The creator is always on the left. */}
            <div className="flex justify-between pt-3">
                {LOCAL_PLAYERS.map((player, index) => (
                    <Avatar
                        key={player.logo}
                        logo={player.logo}
                        name={player.name}
                        active={!ended && shownActive === index}
                        countdown={!ended && shownActive === index ? secondsLeft : null}
                        outcome={resultDeclared ? avatarOutcome(state.result, index) : null}
                    />
                ))}
            </div>

            {confirmingLeave && (
                <LeaveDialog onLeave={onLeave} onStay={() => setConfirmingLeave(false)} />
            )}
        </div>
    );
}