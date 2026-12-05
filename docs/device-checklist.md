# Bot mode: device checklist (v0.2.1)

Run on a real phone (your smallest one) and once on desktop. Tick each line.

## Opening and layout
- [ ] The Add opponent list shows Local and Bot looking identical, with no white ring on either (and none on Stay in the Leave dialog).
- [ ] Nothing scrolls on the landing board, in a Bot game, or at the result, and zoom is still blocked.
- [ ] The board is the same size on the landing board, mid-game and at the result (the reach line is reserved, so it must not jump).
- [ ] On the smallest phone the board is still comfortably tappable, and the ring on a new dot does not touch its neighbours.

## The border and the veil
- [ ] In a Bot game the blue border stays around the board from the first dot to the end of the round, whoever's turn it is.
- [ ] On the bot's turn only a dark veil fades in over the dots, and they can't be tapped. When the turn returns to you, only the veil fades out.
- [ ] Whose turn it is shows on the avatar ring and in the message, not on the border.
- [ ] At the end of a round the border and the veil fade out.
- [ ] Local mode: a steady border and no veil.
- [ ] No green anywhere.

## Tapping dots
- [ ] While you replay, every dot not yet replayed shows a dark blue "?".
- [ ] Pressing a dot turns it blue. After the tap it flashes full blue and fades slowly to a light blue that stays until the turn passes. No tick appears.
- [ ] Quick taps leave a trail of fading dots, and the most recent rests slightly deeper than the older ones.
- [ ] A tapped dot can't be tapped again.
- [ ] After your last replay tap the "?" marks fade into "+" on the white dots, and the blue dots stay blue.
- [ ] In a long sequence (10+ dots) every tapped dot still looks clearly tinted, not white.
- [ ] The message in the add phase reads "...: add one new dot".
- [ ] **The older-player test:** ask them to play a Local round and see whether they now add a dot before passing the device. The ring on the new dot should tell them the turn is over.

## Adding a dot
- [ ] The added dot fades like the others and has a blue ring with a small gap. It has no mark.
- [ ] During the 1 s handoff the dots tapped this turn keep their shades, then everything goes white and "?" fades in for the next player.
- [ ] No dot ever pops in or out.

## Bot mode: the bot's turn
- [ ] Tapping the board during the bot's turn does nothing, and the message reads "Bot's turn: ...".
- [ ] The bot's replay turns the dots blue one by one, and they stay readable against the white ones under the veil.
- [ ] **The bot's pace copies yours.** After you replay at a steady pace, the bot's replay is at about the same pace, never slower than about 1.2 s per dot.
- [ ] A long pause on one of your taps does not make the bot hesitate like that.
- [ ] Before adding its new dot the bot pauses noticeably longer (about 1.5 s), and the new dot never repeats an old one.
- [ ] Rapid tapping during the bot's turn does not slow the bot down or break anything.
- [ ] The bot's turn no longer feels slow or boring, even late in a round.

## Ending a round
- [ ] A wrong tap: the tapped dot is red with a white cross, the correct dot is full blue, the others keep their shades. Then "Bot wins: You tapped the wrong dot" and "Reached N of 25" appear together, then Rematch.
- [ ] N matches the number of dots on the board when you slipped.
- [ ] Letting the 20 s clock run out gives "Bot wins: You ran out of time" with a reach line.
- [ ] Rematch starts round 2 and the bot adds the first dot; the round after that, you start again.
- [ ] Reaching 25 of 25 (Perfect Recall, both players win) shows "Reached 25 of 25". Optional: very long to test.

## Leaving
- [ ] Leave, then confirm: back to the empty board. Start a new Bot game: no stray taps from the old one.
- [ ] Leave while the bot is mid-replay: no taps arrive afterwards.
- [ ] Switch to another tab during the bot's turn and back: the game continues normally.

## Smoothness
- [ ] The veil, the avatar rings, the marks and the dots all change without snapping. If something feels too slow or too quick, tune these in `config.ts`: `TURN_FADE_MS`, `MARK_FADE_MS`, `TAP_MARK_FADE_MS`, `TAP_FADE_MS`, `REST_SHADE_FIRST`, `REST_SHADE_LAST`, `WAIT_VEIL`.
- [ ] The "?" verdict: does it read as "which one is it?" or "tap to reveal"? If it confuses, set `SHOW_GUESS_MARK = false`.

## Known gaps (decision 29)
- Bot taps flash blue at once, with no separate "pressed" moment.

## Release
- [ ] Everything above passes, `npm test`, `npm run typecheck` and the web build are clean, then tag the release:
  `git tag -a v0.2.1 -m "Bot mode polish"` and `git push origin v0.2.1`.