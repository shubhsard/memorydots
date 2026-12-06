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

// After a dot is added the screen holds before the next player's turn begins. It shows the finished sequence
// for HANDOFF_HOLD_MS, with the new dot ringed. Then the dots fade to white one by one in order, each over
// RELEASE_FADE_MS, and only after the last has faded, plus a short HANDOFF_SETTLE_MS, does the turn switch.
// The gap between dots is at most RELEASE_STAGGER_MAX_MS and shrinks so the whole ripple fits RELEASE_WINDOW_MS,
// however long the sequence. The ring fades in over RING_FADE_IN_MS. See handoff.ts.
export const HANDOFF_HOLD_MS = 500;
export const RELEASE_FADE_MS = 300;
export const RELEASE_STAGGER_MAX_MS = 200;
export const RELEASE_WINDOW_MS = 1_200;
export const RING_FADE_IN_MS = 200;
// The turn's timer starts when the dot is added, but the browser starts the fades a frame or two later. This
// buffer makes sure the last dot has fully faded before the switch, so nothing is cut off mid-fade.
export const HANDOFF_SETTLE_MS = 100;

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

// How long the avatar rings take to fade when the turn changes.
export const TURN_FADE_MS = 300;

// How long the red cross on a wrong tap takes to fade in. It answers a tap, so it is quick.
export const TAP_MARK_FADE_MS = 120;

// The border around the dots. It is blue while it is your turn (and on a shared screen, always, while a round
// is live) and grey while it is the opponent's turn, so the blue coming back says "your turn". It crossfades
// between the two over BORDER_FADE_MS, and fades in and out at the start and end of a round. The grey is about
// 4.4:1 against the black board (the spec asks for 3:1); a lighter grey, rgb(163 163 163), is 8.3:1.
export const BORDER_BLUE = "rgb(59 130 246)";
export const BORDER_GREY = "rgb(115 115 115)";
export const BORDER_FADE_MS = 400;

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