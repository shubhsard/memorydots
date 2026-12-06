# Bot mode: device checklist (v0.2.3)

Run on a real phone (your smallest one) and once on desktop. Tick each line.

## Opening and layout
- [ ] The Add opponent list shows Local and Bot looking identical, with no white ring on either (and none on Stay in the Leave dialog).
- [ ] Nothing scrolls on the landing board, in a Bot game, or at the result, and zoom is still blocked.
- [ ] The board is the same size on the landing board, mid-game and at the result.
- [ ] **The avatars sit directly under the board, with the guide message and the Leave/Rematch links below them.** The order is the same on the landing board, so nothing jumps when a game starts.
- [ ] When the message changes (including a two-line message, the result and the reach line), the board and the avatars do not move.
- [ ] The crown on the winner and the countdown badge on the active avatar do not touch the board's border.
- [ ] Leave and Rematch at the bottom are comfortable to tap and clear of the phone's bottom edge or home bar.
- [ ] On the smallest phone the board is still comfortably tappable, two-digit numbers fit inside the dots, and the ring on a new dot does not touch its neighbours.

## Tapping dots and numbers
- [ ] Untapped dots are plain white: no question marks and no plus signs anywhere.
- [ ] Pressing a dot turns it blue. After the tap it flashes full blue with a white number and fades slowly to a light blue with a dark navy number. No tick appears.
- [ ] The number is the dot's place in the sequence (1, 2, 3...), and it is readable on the lightest and the deepest shade.
- [ ] Quick taps leave a trail of fading dots, and a tapped dot can't be tapped again.
- [ ] In a long sequence (10+ dots) every tapped dot still looks clearly tinted, not white.
- [ ] The message in the add phase reads "...: add one new dot".
- [ ] **The older-player test:** ask them to play a Local round and see whether they add a dot before passing the device, now that the plus marks are gone. The ring on the new dot should tell them the turn is over.

## The end of a turn (the release)
- [ ] After you add a dot it gets the next number and a blue ring. For about half a second the whole numbered sequence stays.
- [ ] Then the dots fade to white one by one, in the order of the sequence: 1, 2, 3 ... and the new dot last. Each dot's blue and its number fade together, and the ring fades with the last one.
- [ ] Only after the last dot has faded does the turn switch. The next player starts with a clean white board and nothing pops in.
- [ ] With one dot the pause is short (under a second); with a long sequence it takes about two seconds, never more.
- [ ] It does not feel too slow late in a game. If it does, shorten `RELEASE_WINDOW_MS` or `HANDOFF_HOLD_MS` in `config.ts`.
- [ ] The guide message "... added a dot" shows throughout, and tapping during the pause does nothing.

## The border
- [ ] In a Bot game the border is blue on your turn and turns grey when the turn passes to the bot. When the blue comes back, it is your turn.
- [ ] The change is a smooth crossfade: the border never disappears, flickers or jumps, and nothing covers the dots. Dots look exactly the same on both turns.
- [ ] The grey is clearly visible against the black board.
- [ ] Tapping a dot on the bot's turn does nothing. Notice whether the dots still look tappable and whether that confuses anyone; the avatar ring and the message are the other cues.
- [ ] Whose turn it is also shows on the avatar ring and in the message.
- [ ] At the end of a round the border fades out; Rematch starts a new round with it fading in.
- [ ] Local mode: a steady blue border, whoever's turn it is.
- [ ] No green anywhere.

## Bot mode: the bot's turn
- [ ] Tapping the board during the bot's turn does nothing, and the message reads "Bot's turn: ...".
- [ ] The bot's replay turns the dots blue one by one with numbers, readable.
- [ ] **The bot's pace copies yours**, never slower than about 1.2 s per dot, and a long pause of yours does not make it hesitate.
- [ ] Before adding its new dot the bot pauses noticeably longer (about 1.5 s), and the new dot never repeats an old one.
- [ ] Rapid tapping during the bot's turn does not slow the bot down or break anything.
- [ ] **The recap question:** the waiting player sees the numbers fade in order before their turn. Does it feel like help you don't want? If so, set `SHOW_NUMBERS_TO_WAITING = false`, or shrink `RELEASE_WINDOW_MS`.

## Ending a round
- [ ] A wrong tap: the tapped dot is red with a white cross, the correct dot is full blue, the others keep their numbers and shades. Then "Bot wins: You tapped the wrong dot" and "Reached N of 25" appear together, then Rematch.
- [ ] N matches the number of dots on the board when you slipped.
- [ ] Letting the 20 s clock run out gives "Bot wins: You ran out of time" with a reach line.
- [ ] Rematch starts round 2 and the bot adds the first dot; the round after that, you start again.
- [ ] Reaching 25 of 25 (Perfect Recall, both players win) shows "Reached 25 of 25" and every dot numbered. Optional: very long to test.

## Leaving
- [ ] Leave, then confirm: back to the empty board. Start a new Bot game: no stray taps from the old one.
- [ ] Leave while the bot is mid-replay or mid-release: no taps arrive afterwards.
- [ ] Switch to another tab during the bot's turn and back: the game continues normally.

## Tuning (all in `config.ts`)
`TURN_FADE_MS`, `BORDER_BLUE`, `BORDER_GREY`, `BORDER_FADE_MS`, `TAP_FADE_MS`, `REST_SHADE_FIRST`, `REST_SHADE_LAST`, `TAP_MARK_FADE_MS`, `HANDOFF_HOLD_MS`, `RELEASE_FADE_MS`, `RELEASE_STAGGER_MAX_MS`, `RELEASE_WINDOW_MS`, `RING_FADE_IN_MS`, `SHOW_NUMBERS_TO_WAITING`.

## Known gaps (decision 29)
- Bot taps flash blue at once, with no separate "pressed" moment.

## Release
- [ ] Everything above passes, `npm test`, `npm run typecheck` and the web build are clean, then tag the release:
  `git tag -a v0.2.3 -m "Grey border and avatar layout"` and `git push origin v0.2.3`.