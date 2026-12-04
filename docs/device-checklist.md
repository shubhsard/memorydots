# Bot mode: device checklist (v0.2.0)

Run on a real phone (your smallest one) and once on desktop. Tick each line.

## Opening and layout
- [ ] The Add opponent list shows Local and Bot looking identical, with no white ring on either (and none on Stay in the Leave dialog).
- [ ] Nothing scrolls on the landing board, in a Bot game, or at the result, and zoom is still blocked.
- [ ] The board is the same size on the landing board, mid-game and at the result (the reach line is reserved, so it must not jump).
- [ ] On the smallest phone the board is still comfortably tappable. If the extra reach line made it too small, note the phone and screen size.

## Local mode is unchanged
- [ ] One blue border follows the active player, fading as the turn changes, and there is no blue tint.
- [ ] A round ends with "Reached N of 25" under the result message, and the rematch alternates the starter.

## Marks while you play
- [ ] While you replay, every dot not yet replayed shows a "?". A correct tap turns that dot's "?" into a tick quickly, with no lag.
- [ ] After your last replay tap the "?" marks fade into "+" and the ticks stay.
- [ ] Tapping a "+" dot: the other "+" marks fade out while the new dot holds its green, then fades.
- [ ] When the turn passes, "?" fades in for the next player. No dot ever pops in or out.
- [ ] **Verdict on "?":** does it read as "which one is it?", or could someone take it as "tap to reveal"? Try it with an older player. If it confuses, set `SHOW_GUESS_MARK = false` in `config.ts`.
- [ ] A wrong tap shows the red cross quickly, with no fade lag.

## Bot mode: your turn and the bot's turn
- [ ] You start round 1 with the blue border on the board. Add a dot.
- [ ] After the 1 s handoff the border fades out and a blue tint fades in over the dots.
- [ ] Tapping the board during the bot's turn does nothing, and the message reads "Bot's turn: ...".
- [ ] **The bot's pace copies yours.** After you replay at a steady pace, the bot's replay ticks at about the same pace. If you replay fast, it is fast; if you replay slowly, it is slower but never slower than about 1.2 s per dot.
- [ ] A long pause on one of your taps does not make the bot hesitate like that.
- [ ] Before adding its new dot, the bot pauses noticeably longer than between replay taps (about 1.5 s), and the new dot never repeats an old one.
- [ ] After its dot there is the usual 1 s handoff, then the tint fades out and the border fades in.
- [ ] Rapid tapping during the bot's turn does not slow the bot down or break anything.
- [ ] The bot's turn no longer feels slow or boring, even late in a round.

## Ending a round
- [ ] A wrong tap reveals the right dot, then "Bot wins: You tapped the wrong dot" and "Reached N of 25" appear together, then Rematch.
- [ ] N matches the number of dots on the board when you slipped.
- [ ] Letting the 20 s clock run out gives "Bot wins: You ran out of time" with a reach line.
- [ ] Rematch starts round 2 and the bot adds the first dot; the round after that, you start again.
- [ ] Reaching 25 of 25 (Perfect Recall, both players win) shows "Reached 25 of 25". Optional: very long to test.

## Leaving
- [ ] Leave, then confirm: back to the empty board. Start a new Bot game: no stray taps from the old one.
- [ ] Leave while the bot is mid-replay: no taps arrive afterwards.
- [ ] Switch to another tab during the bot's turn and back: the game continues normally.

## Smoothness
- [ ] The border, the tint and the avatar rings all change together, without snapping. If it feels too slow or too quick, tune `TURN_FADE_MS`, `MARK_FADE_MS` and `TAP_MARK_FADE_MS` in `config.ts`.

## Known gaps (decision 29)
- Bot taps appear as a tick at once, with no green "pressed" moment.

## Release
- [ ] Everything above passes, `npm test`, `npm run typecheck` and the web build are clean, then tag the release:
  `git tag -a v0.2.0 -m "Bot mode"` and `git push origin v0.2.0`.