# memorydots

A two-player memory and focus game on a 5x5 grid of dots. Players take turns replaying a growing
sequence of dots in order, then add one new dot. The first player to forget loses.

**Status:** Local mode (two players, one device) and Bot mode (you against a bot that never forgets) are playable. Remote and Random modes are next.
Live site: add the Vercel URL here.

The rules, modes and design decisions live in [GAME_SPEC.md](./GAME_SPEC.md), the single source of truth.

## How a turn works

1. Replay every dot in the sequence so far, in order.
2. Then add one new dot that is not already in the sequence.
3. The next player does the same, and the sequence grows by one each turn.
4. A wrong tap, or 20 seconds of stalling, loses the round. Replaying all 25 dots is a shared win.

## Layout

```
packages/
  engine/   pure game rules (types, applyEvent, tests); no framework code
apps/
  web/      Next.js app: the board, Local and Bot modes, and later Learn and the Remote client
  server/   game server for Remote and Random modes (not built yet)
  cli/      terminal adapter over the engine
docs/       checklists and notes
```

Every app imports the engine as `@memorydots/engine`. The engine is never deployed on its own;
each app bundles it at build time from the same commit.

## Commands (from the repo root)

```
npm install                          # install everything and link the workspaces
npm test                             # run tests in every package
npm run typecheck                    # typecheck every package
npm run build                        # build every package
npm run dev -w @memorydots/web       # run the web app locally
npm start -w @memorydots/cli         # play in the terminal
```

## Deployment

- **Web:** Vercel, with Root Directory `apps/web` and "Include source files outside of the Root
  Directory in the Build Step" enabled, so the build can see `packages/engine`.
- **Server (later):** Render, built from the repo root.

Test files are excluded from the web production build, and each workspace declares the
dependencies it imports (Vercel does not rely on root-level dev dependencies).