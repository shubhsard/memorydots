import type { EngineConfig } from "@memorydots/engine";
import type { PlayerInfo } from "./guide";

// MVP: a single level, the 5x5 grid of 25 dots, two players.
// Stall limits match the spec: 10 s idle, then a visible 10 s countdown.
export const LOCAL_CONFIG: EngineConfig = {
  levels: [{ levelNumber: 1, levelType: "grid", dotCount: 25 }],
  playerCount: 2,
  idleMs: 10_000,
  countdownMs: 10_000,
};

// Number of dots on the board, also used for the empty board shown before an opponent is added.
export const BOARD_DOT_COUNT = LOCAL_CONFIG.levels[0].dotCount;

// After a dot is added the board holds this long before the next player's turn begins:
// the new dot is ringed and fades from full blue to its resting shade. (The spec said about 3 seconds; 1 second was chosen.)
export const HANDOFF_MS = 1_000;

// One person looking at their own screen (the empty board now; Bot, Remote and Random later).
export const YOU: PlayerInfo = { name: "You", logo: "Y", turnLabel: "Your turn", winLabel: "You win" };

// Local mode: two people share one screen, so neither is "You". The creator is Player 1,
// on the left, and goes first.
export const LOCAL_PLAYERS: PlayerInfo[] = [
  { name: "Player 1", logo: "1", turnLabel: "Player 1's turn", winLabel: "Player 1 wins" },
  { name: "Player 2", logo: "2", turnLabel: "Player 2's turn", winLabel: "Player 2 wins" },
];

// Bot mode: one human against a bot that never forgets. The human is the creator: on the left,
// first to play in round 1 (the starter alternates after that). Engine player 0 is the human,
// player 1 is the bot.
export const BOT_PLAYERS: PlayerInfo[] = [
  YOU,
  { name: "Bot", logo: "B", turnLabel: "Bot's turn", winLabel: "Bot wins" },
];
export const BOT_HUMAN_INDEX = 0;
export const BOT_PLAYER_INDEX = 1;

// Bot pacing. The bot replays at the pace the player replayed at in their last turn (the median gap
// between their replay taps), kept within these limits, so it looks like it is simply copying them.
// With no replay to copy yet it uses the default gap. Before adding its new dot it pauses a little
// longer, so the player can register which dot is the new one.
export const BOT_DEFAULT_GAP_MS = 600;
export const BOT_MIN_GAP_MS = 350;
export const BOT_MAX_GAP_MS = 1_200;
export const BOT_ADD_PAUSE_MS = 1_500;

// How long the blue border, the waiting overlay and the avatar rings take to fade when the turn changes.
export const TURN_FADE_MS = 300;

// The "?" guess mark: while a player is replaying, dots not yet replayed show "?" and the "?" turns into "+"
// when it is time to add a dot, so no dot is ever empty. Set to false for plain dots while replaying.
export const SHOW_GUESS_MARK = true;

// How long a mark (?, +) takes to fade in or out. Marks that answer a tap (the red cross)
// are quicker, so a tap still gets an immediate answer.
export const MARK_FADE_MS = 250;
export const TAP_MARK_FADE_MS = 120;

// The veil over the dots while it is the other player's turn ("you cannot tap now"). A neutral dark veil
// dims the dots, so blue dots a player has tapped still stand out from the white ones. For the earlier blue tint,
// use "rgb(59 130 246 / 30%)".
export const WAIT_VEIL = "rgb(0 0 0 / 50%)";

// Tapped dots. A dot flashes full blue when it is tapped and fades over TAP_FADE_MS to a resting shade of
// blue, which stays until the turn passes. The shade grows with the dot's place in the sequence, from
// REST_SHADE_FIRST (the first dot) to REST_SHADE_LAST (the newest), as a share of full blue. The first
// stays clearly tinted so a tapped dot never looks untapped, even in a sequence of 25.
export const REST_SHADE_FIRST = 0.3;
export const REST_SHADE_LAST = 0.55;
export const TAP_FADE_MS = 1_500;

// Each tapped dot shows its place in the sequence as a number, on every screen: the player whose turn it is
// sees their own, and the waiting player watches the opponent's numbers appear as they tap. Set to false to
// hide them on the waiting player's screen, so the board does not spell the whole ordered sequence out to
// the player who must recall it next. They always show on a shared screen (Local) and once a round has ended.
export const SHOW_NUMBERS_TO_WAITING = true;