"use client";

import { useState } from "react";
import { getColumns, getIdleDotViews } from "../game/boardModel";
import { BOARD_DOT_COUNT, YOU } from "../game/config";
import type { OpponentKind } from "../game/opponents";
import Avatar from "./Avatar";
import Board from "./Board";
import BoardArea from "./BoardArea";
import GuideBar from "./GuideBar";
import OpponentDialog from "./OpponentDialog";
import OpponentSlot from "./OpponentSlot";
import TextButton from "./TextButton";

interface EmptyBoardProps {
    onChoose: (kind: OpponentKind) => void;
    /** Opens the rules page. */
    onLearn: () => void;
}

// The landing screen: the same layout as a game (board, avatars, guide bar), but the dots are untappable
// until an opponent is added in the empty slot on the right.
export default function EmptyBoard({ onChoose, onLearn }: EmptyBoardProps) {
    const [choosing, setChoosing] = useState(false);
    const dots = getIdleDotViews(BOARD_DOT_COUNT);

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-3">
            <BoardArea>
                <Board dots={dots} columns={getColumns(dots.length)} onTap={() => { }} />
            </BoardArea>

            <div className="flex justify-between pt-3">
                <Avatar logo={YOU.logo} name={YOU.name} active={false} />
                <OpponentSlot onClick={() => setChoosing(true)} />
            </div>

            {/* The links row is where Leave and Rematch sit in a game, so the layout is the same. */}
            <GuideBar message="Add an opponent to start">
                <TextButton onClick={onLearn}>Learn how to play</TextButton>
            </GuideBar>

            {choosing && <OpponentDialog onChoose={onChoose} onClose={() => setChoosing(false)} />}
        </div>
    );
}