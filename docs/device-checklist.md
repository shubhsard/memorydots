# Bot mode: device checklist (v0.3.0)

Run on a real phone (your smallest one) and once on desktop. Tick each line.

## Learn how to play
- [ ] The landing screen shows a blue underlined "Learn how to play" button under the avatars and the message. The board and avatars have not moved.
- [ ] Tapping it opens the rules page with the title "How to play", six numbered rules, **Close** at the top right and **Back** at the bottom.
- [ ] The rules read easily and are true to the game (check each against a real round). The ring line matches what you see when you add a dot.
- [ ] Close and Back both return to the landing screen, and Escape does on desktop. From there you can add an opponent or read the rules again.
- [ ] On your smallest phone all six rules fit, or the rules list scrolls while Close and Back stay in place. Nothing is cut off.
- [ ] No white ring around the title when the page opens, and the text is comfortable to read at your usual text size.

## Opening and layout
- [ ] The Add opponent list shows Local and Bot looking identical, with no white ring on either (and none on Stay in the Leave dialog).
- [ ] Nothing scrolls on the landing board, in a Bot game, or at the result, and zoom is still blocked.
- [ ] The board is the same size on the landing board, mid-game and at the result.
- [ ] **The avatars sit directly under the board, with the guide message and the Leave/Rematch links below them.** The order is the same on the landing board, so nothing jumps when a game starts.
- [ ] When the message changes (including a two-line message, the result and the reach line), the board and the avatars do not move.
- [ ] The crown on the winner and the countdown badge on the active avatar do not touch the board's border.
- [ ] Leave and Rematch at the bottom are comfortable to tap and clear of the phone's bottom edge or home bar.
- [ ] On the smallest phone the board is still comfortably tappable and the ring on a new dot does not touch its neighbours.

## Tapping dots
- [ ] Untapped dots are plain white: no question marks, no plus signs and no numbers anywhere.
- [ ] Pressing a dot turns it blue. After the tap it **stays exactly that blue**, with no fade, no flash and no change when you lift your finger.
- [ ] The blue is clearly different from the white dots, also in bright light.
- [ ] A tapped dot can't be tapped again. Tapping a white dot after your sequence is done adds a new dot.
- [ ] The message in the add phase reads "...: add one new dot".
- [ ] **The older-player test:** ask them to play a Local round and see whether they add a dot before passing the device. The ring on the new dot and the message should tell them the turn is over.

## The end of a turn
- [ ] After you add a dot it turns blue and gets a blue ring. For about half a second the whole pattern stays.
- [ ] Then **all the dots fade to white together**, and the ring stays around the new dot.
- [ ] Then the ring fades. Only after that does the turn switch, and the border crossfades to the other player.
- [ ] The pause is the same length for a short and a long sequence, and feels calm, not slow. If not, tune `HANDOFF_HOLD_MS`, `RELEASE_FADE_MS` and `RING_FADE_OUT_MS` in `config.ts`.
- [ ] No blue flash or pop at any step, especially at the moment the turn switches.
- [ ] The guide message "... added a dot" shows throughout, and tapping during the pause does nothing.

## The border
- [ ] In a Bot game the border is blue on your turn and turns grey when the turn passes to the bot. When the blue comes back, it is your turn.
- [ ] The change is a smooth crossfade: the border never disappears, flickers or jumps, and nothing covers the dots.
- [ ] The grey is clearly visible against the black board.
- [ ] Tapping a dot on the bot's turn does nothing. Notice whether the dots still look tappable and whether that confuses anyone; the grey border, the avatar ring and the message are the other cues.
- [ ] At the end of a round the border fades out; Rematch starts a new round with it fading in.
- [ ] Local mode: a steady blue border, whoever's turn it is.
- [ ] No green anywhere.

## Bot mode: the bot's turn
- [ ] Tapping the board during the bot's turn does nothing, and the message reads "Bot's turn: ...".
- [ ] The bot's replay turns the dots blue one by one, in the same steady blue.
- [ ] **The bot's pace copies yours**, never slower than about 1.2 s per dot, and a long pause of yours does not make it hesitate.
- [ ] Before adding its new dot the bot pauses noticeably longer (about 1.5 s), and the new dot never repeats an old one.
- [ ] Rapid tapping during the bot's turn does not slow the bot down or break anything.

## Ending a round
- [ ] A wrong tap: the tapped dot is red with a white cross, the right dot is blue with a ring so it stands out, and the other dots stay blue. Then "Bot wins: You tapped the wrong dot" and "Reached N of 25" appear together, then Rematch.
- [ ] N matches the number of dots on the board when you slipped.
- [ ] Letting the 20 s clock run out gives "Bot wins: You ran out of time" with a reach line.
- [ ] Rematch starts round 2 and the bot adds the first dot; the round after that, you start again.
- [ ] Reaching 25 of 25 (Perfect Recall, both players win) shows "Reached 25 of 25". Optional: very long to test.

## Leaving
- [ ] Leave, then confirm: back to the empty board. Start a new Bot game: no stray taps from the old one.
- [ ] Leave while the bot is mid-replay or mid-pause: no taps arrive afterwards.
- [ ] Switch to another tab during the bot's turn and back: the game continues normally.

## Tuning (all in `config.ts`)
`TURN_FADE_MS`, `BORDER_BLUE`, `BORDER_GREY`, `BORDER_FADE_MS`, `TAPPED_COLOUR` (not lighter than about 85% of the brand blue), `TAP_MARK_FADE_MS`, `HANDOFF_HOLD_MS`, `RELEASE_FADE_MS`, `RING_FADE_IN_MS`, `RING_FADE_OUT_MS`, `HANDOFF_SETTLE_MS`.

## Known gaps (decision 29)
- Bot taps turn blue at once, with no separate "pressed" moment.

## Parked (decision 50)
- A blue fingerprint on tapped dots, after the MVP and probably only on touch screens.

## Release
- [ ] Everything above passes, `npm test`, `npm run typecheck` and the web build are clean, then tag the release:
  `git tag -a v0.3.0 -m "Bot mode complete"` and `git push origin v0.3.0`.