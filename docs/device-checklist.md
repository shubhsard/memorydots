# Bot mode: device checklist (v0.2.0)

Run on a real phone (your smallest one) and once on desktop. Tick each line.

## Opening and layout
- [ ] The empty board's Add opponent list shows Local and Bot.
- [ ] Nothing scrolls on the landing board, in a Bot game, or at the result, and zoom is still blocked.
- [ ] The board is the same size on the landing board, mid-game and at the result (the reach line is reserved, so it must not jump).
- [ ] On the smallest phone the board is still comfortably tappable. If the extra reach line made it too small, note the phone and screen size.

## Local mode is unchanged
- [ ] One blue border follows the active player, there is no blue tint, and both players tap as before.
- [ ] A round ends with "Reached N of 25" under the result message, and the rematch alternates the starter.

## Bot mode: your turn
- [ ] You start round 1 with the blue border on the board. Add a dot.
- [ ] After the 1 s handoff the border goes and a blue tint covers the dots.

## Bot mode: the bot's turn
- [ ] Tapping the board does nothing, and the message reads "Bot's turn: ...".
- [ ] The bot's replay ticks off dot by dot, roughly 1 to 3 s per tap, then it adds one dot (it never repeats a dot).
- [ ] After its dot there is the usual 1 s handoff, then the tint goes and the border returns.
- [ ] Rapid tapping during the bot's turn does not slow the bot down or break anything.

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

## Known gaps (decision 29)
- Bot taps appear as a tick at once, with no green "pressed" moment.