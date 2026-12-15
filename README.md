# CobraNova — Beyond the Game

CobraNova is a local, bilingual basketball club website prototype for a board presentation. It includes a five-scene cinematic introduction, a navigation hub, a sourced Coaches & Board directory, a [verified sponsor showcase](docs/SPONSORS.md) and five fictional information pages. The [members portal](docs/MEMBERS-PORTAL.md) includes a personalized coach demo for Giuseppe Tempone (Peppe), Coach of V14-1.

## Run locally

Use the installed dependencies and the pnpm version pinned in `package.json`.

```sh
pnpm dev
```

Open `http://127.0.0.1:3000`. On the first visit, choose a language to start the introduction. Scroll, swipe, use the arrow keys or select a numbered scene. Skip to the hub at any time and use Replay introduction to start again. Returning visits open the hub in the saved language. Direct URLs such as `/nl/trainers` and `/en/coaches` open the linked page, and the Home link replays the introduction.

### Run the public site and private demo together

```sh
./scripts/start-local-servers.sh
```

The launcher builds once and starts both instances on loopback. Open the
[public site](http://127.0.0.1:3000/en) or the [private demo login](http://127.0.0.1:3110/en/members/login).
The public instance runs with demo sign-in disabled. The private instance
gets a fresh session key on each launch. Press Ctrl+C to stop both instances.
Use `--skip-build` to reuse an existing build or set `COBRANOVA_PUBLIC_PORT`
and `COBRANOVA_PRIVATE_PORT` to choose different ports.

## CobraNova Studio

In development, open a localized home page and select Studio or press **Alt+Shift+S**. Press Escape inside the panel to close it. Changes preview live where supported. Replay to apply a new player selection. Use Presets to save named configurations, import or export JSON, or restore the original settings.

Studio is available on development builds. Audio respects the visitor’s existing sound toggle. All five audio cues are awaiting local assets.

## Verify the prototype

```sh
pnpm typecheck
pnpm lint
pnpm build
pnpm test:e2e
pnpm exec playwright test --config playwright.studio.config.ts
```

The Playwright suite uses the installed Chromium browser and starts the production build on loopback port 3101. The Studio suite runs a separate local development server on port 3102 with its own build directory. On a machine without Chromium for this Playwright version, install it with `pnpm exec playwright install chromium`.

If the command sandbox blocks Turbopack’s worker port, run `node node_modules/next/dist/bin/next build` with local port access.

See the [implementation plan](docs/IMPLEMENTATION-PLAN.md), [requirements](docs/REQUIREMENTS.md), [architecture](docs/ARCHITECTURE.md), [storyboard](docs/STORYBOARD.md), [asset register](docs/ASSETS.md) and [changelog](docs/CHANGELOG.md).
