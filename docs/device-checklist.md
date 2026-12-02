# Device checklist

Run this on a real phone (and again on a second, different phone) before tagging a release.
Open the live Vercel URL in a fresh tab. Two people are needed for the play steps.

Record: device, OS version, browser, date, and anything that looked wrong.

## First load and fit
- [ ] The tab title reads "memorydots".
- [ ] Only a brief browser-made white frame at most while loading; the page itself is black.
- [ ] Portrait: the whole game (board, guide message, links, both avatars) is visible with no scrolling.
- [ ] Nothing is hidden behind the notch or the bottom bar.
- [ ] The title shows on a tall phone and is hidden on a short one.
- [ ] Rotate sideways: "Turn your phone upright to play" fills the screen. Rotate back: the game is as it was.

## Landing board
- [ ] The dots are dim and cannot be tapped. The guide says "Add an opponent to start".
- [ ] Tapping "Add opponent" opens the list. Cancel closes it.
- [ ] Choosing Local starts the game, and the left avatar becomes Player 1.

## Playing (two people)
- [ ] Player 1 adds a dot: it flashes green and fades over about a second, Player 1 stays highlighted, then Player 2 becomes active.
- [ ] Tapping during that second does nothing.
- [ ] Player 2 replays correctly (ticks appear and dim), then adds a dot.
- [ ] The guide message never says how many dots there are.
- [ ] A wrong tap: red cross on the tapped dot, green on the right dot, "Wrong tap", then the result, then the Rematch link.
- [ ] The winner has a crown and the loser a red ring.
- [ ] Rematch starts a new round with the other player going first.
- [ ] Do nothing for 10 seconds: a number counts down on the active avatar. At 0 that player loses.

## Leaving
- [ ] Leave opens the confirmation. Stay keeps the game. Leave returns to the empty board.

## Touch and readability
- [ ] Tapping dots quickly does not zoom the page, select text, or flash grey.
- [ ] Dots are easy to hit, including when the tap lands slightly off-centre.
- [ ] The guide message and links are readable at arm's length.
- [ ] Dim dots and ticks are clearly visible against the black.
- [ ] With the phone in light mode there is no white strip at the edges.