"use client";

import { useState } from "react";
import { getColumns } from "../game/boardModel";
import { guideMessage } from "../game/guide";
import type { PlayerInfo } from "../game/guide";
import { avatarOutcome, resultMessage } from "../game/result";
import { reachMessage } from "../game/reach";
import type { GameTransport } from "../game/transport";
import { displayedActivePlayer } from "../game/turn";
import { useCountdown } from "../game/useCountdown";
import { useGame } from "../game/useGame";
import { useResultStage } from "../game/useResultStage";
import { playgroundState, viewerDotViews } from "../game/viewer";
import Avatar from "./Avatar";
import Board from "./Board";
import BoardArea from "./BoardArea";
import GuideBar from "./GuideBar";
import LeaveDialog from "./LeaveDialog";
import TextButton from "./TextButton";

interface GameViewProps {
    transport: GameTransport;
    /** The two avatars, creator first (left). */
    players: PlayerInfo[];
    /**
     * Which engine player this screen belongs to, or null when two people share it (Local).
     * It decides who a tap is sent as, and which turns this screen may tap in.
     */
    me: number | null;
    onLeave: () => void;
}

// Works with any GameTransport: it never knows where the rules run or who the other player is.
export default function GameView({ transport, players, me, onLeave }: GameViewProps) {
    const { snapshot, send, rematch } = useGame(transport);
    const { state } = snapshot;
    const secondsLeft = useCountdown(snapshot.clock);
    const [confirmingLeave, setConfirmingLeave] = useState(false);

    const dots = viewerDotViews(snapshot, me);
    const playground = playgroundState(snapshot, me);
    const shownActive = displayedActivePlayer(snapshot);
    const columns = getColumns(dots.length);
    const ended = state.phase === "ended";

    // After a wrong tap the board first reveals the right dot; then the result is declared,
    // and only after that can a rematch be requested.
    const stage = useResultStage(snapshot);
    const resultDeclared = stage === "result" || stage === "rematch";
    const message =
        resultDeclared && state.result !== null
            ? resultMessage(state.result, players)
            : guideMessage(snapshot, players);
    // "Reached 14 of 25" sits under the result message, and only once the result is declared.
    const detail = resultDeclared ? reachMessage(snapshot) : null;

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-3">
            {/* The border is blue on your turn and grey while you wait. A shared screen (Local) keeps it blue. */}
            <BoardArea border={playground.border}>
                <Board
                    dots={dots}
                    columns={columns}
                    onTap={(dot) => send({ type: "tap", player: me ?? state.activePlayer, dot })}
                />
            </BoardArea>

            {/* Directly under the board, so a changing message below never moves them. The creator is always on the left. */}
            <div className="flex justify-between pt-3">
                {players.map((player, index) => (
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

            {/* Leaving counts as a loss; in Local and Bot mode it returns to the empty board. */}
            <GuideBar message={message} detail={detail}>
                {stage === "rematch" && <TextButton onClick={rematch}>Rematch</TextButton>}
                <TextButton onClick={() => setConfirmingLeave(true)}>Leave</TextButton>
            </GuideBar>

            {confirmingLeave && (
                <LeaveDialog onLeave={onLeave} onStay={() => setConfirmingLeave(false)} />
            )}
        </div>
    );
}