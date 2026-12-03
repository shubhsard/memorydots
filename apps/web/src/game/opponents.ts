// The opponents a player can add from the empty board. Local and Bot exist so far;
// Remote and Random are added here as they are built, so the list never offers dead options.
export type OpponentKind = "local" | "bot";

export interface OpponentOption {
    kind: OpponentKind;
    title: string;
    description: string;
}

export const OPPONENT_OPTIONS: OpponentOption[] = [
    { kind: "local", title: "Local", description: "Two players, one device" },
    { kind: "bot", title: "Bot", description: "You against a bot that never forgets" },
];