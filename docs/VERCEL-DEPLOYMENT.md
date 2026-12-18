# CobraNova board demonstration on Vercel

Use a dedicated Vercel project and a dedicated Upstash Redis database. The
board demo uses fictional member records and public NBB competition data.
The board password gives reviewers access to all four fictional role choices.
Share the URL and password separately with the intended reviewers.

## Stage and build locally

Stage a committed revision from the feature branch. The script creates a
fresh temporary directory from Git and prints its path. It excludes the public
route entry points, full public media tree, graphics, review captures and
local configuration. The public asset allowlist contains only the supplied
CobraNova logo. The staged package enforces members-only mode even if the
deployment mode variable is omitted.

```sh
cd /Users/ilpeppino/dev/cobranova-website
git status --short --branch
board_stage="$(python3 scripts/stage-board-deployment.py HEAD)"
find "$board_stage/public" -type f -print
(cd "$board_stage" && pnpm install --frozen-lockfile && pnpm build)
```

The deploy command below uses the same staged directory. Run it from a new
stage when changing commits. The default repository build still serves the
full website and uses the existing local environment settings.

## Create and configure the project

1. Confirm that your Vercel plan permits this use. Hobby is limited to
   personal or non-commercial use under Vercel’s terms. Use an existing eligible
   team or stop if setup requires a paid plan you have not approved.
   [Vercel terms](https://vercel.com/legal/terms)
2. Install the Vercel CLI, sign in, and link the staged directory. Pick your
   intended account/team, choose a new project named
   `cobranova-board-review`, and choose the current directory. Use the
   Next.js preset, project root `./`, default Build and Output settings,
   and Node.js 24.x. Keep the Git repository disconnected. Leave automatic
   exposure of Vercel System Environment Variables enabled so the gate can
   use the platform-provided client IP for rate limiting.
   [Vercel CLI setup](https://vercel.com/docs/projects/deploy-from-cli),
   [Vercel request headers](https://vercel.com/docs/headers/request-headers)

   ```sh
   pnpm add --global vercel
   vercel login
   vercel link --cwd "$board_stage"
   ```

3. In the Vercel dashboard go to **Storage → Create Database → Upstash for
   Redis**. Install the integration if prompted. Choose **Free** if offered
   and a region near the Vercel Functions region. Connect it only to
   `cobranova-board-review` for Preview and, if needed, Production. Keep
   the read/write REST credential. Use a single database region for
   consistent revocation across instances. If the integration does not offer
   Free, use a Free database from your own Upstash account and copy its REST
   credentials into the Vercel environment settings. Stop if your account
   requires a paid resource.
   [Upstash integration](https://upstash.com/docs/redis/howto/vercelintegration),
   [Upstash plans](https://upstash.com/pricing/redis)
4. In **Project → Settings → Environment Variables** add these values to
   **Preview**. Add separate values to **Production** if using a stable
   production alias. Use Vercel’s Sensitive setting for secrets where available.
   If Marketplace created prefixed or alternate variables, add the exact
   names below using the Redis database’s REST URL and read/write token.
   [Vercel environment variables](https://vercel.com/docs/environment-variables),
   [Corepack on Vercel](https://vercel.com/docs/builds/configure-a-build#corepack)

   | Variable | Value |
   | --- | --- |
   | `ENABLE_EXPERIMENTAL_COREPACK` | `1` to use the pinned pnpm version |
   | `COBRANOVA_DEPLOYMENT_MODE` | `members-only` |
   | `COBRANOVA_MEMBERS_DEMO` | `1` |
   | `COBRANOVA_SESSION_STORE` | `redis` |
   | `COBRANOVA_REDIS_NAMESPACE` | `cobranova-board-preview` for Preview, `cobranova-board-production` for Production |
   | `UPSTASH_REDIS_REST_URL` | Database HTTPS REST origin |
   | `UPSTASH_REDIS_REST_TOKEN` | Database read/write REST token |
   | `COBRANOVA_BOARD_PASSWORD` | Independently generated password of 20–256 characters |
   | `COBRANOVA_BOARD_COOKIE_SECRET` | Independent 64-character hexadecimal signing key |
   | `COBRANOVA_DEMO_SESSION_SECRET` | Another independent 64-character hexadecimal signing key |
   | `COBRANOVA_BOARD_SESSION_SECONDS` | `28800` |
   | `COBRANOVA_DEMO_SESSION_SECONDS` | `7200` |
   | `COBRANOVA_DEMO_HTTP_LOOPBACK` | `0` |
   | `COBRANOVA_NBB_MODE` | `snapshot` |

   Generate values on macOS and paste them directly from the clipboard into
   the dashboard. Keep the board password in your password manager and clear the clipboard
   after finishing.

   ```sh
   for board_var in COBRANOVA_BOARD_PASSWORD COBRANOVA_BOARD_COOKIE_SECRET COBRANOVA_DEMO_SESSION_SECRET; do
     board_bytes=32
     if [ "$board_var" = COBRANOVA_BOARD_PASSWORD ]; then board_bytes=24; fi
     openssl rand -hex "$board_bytes" | tr -d '\n' | pbcopy
     printf 'Paste %s, then press Return here. ' "$board_var"
     read -r board_ack
   done
   printf '' | pbcopy
   ```

## Deploy and validate access

Deploy the staged source after reviewing the configuration. The CLI command
uploads the staged directory and creates a Preview deployment.

```sh
vercel deploy --cwd "$board_stage"
```

Keep Vercel Authentication enabled for the first check. To let board
members use the app gate without Vercel accounts, choose a shareable link
if your plan and review policy permit it, or create a protection exception
for a dedicated demo domain. Test using the exact share URL in a private
window. A Vercel authentication screen before the CobraNova gate means that
Vercel protection still applies to that URL. Keep the app gate active on
every accessible deployment. [Vercel Deployment Protection](https://vercel.com/docs/deployment-protection),
[Vercel protection changes](https://vercel.com/changelog/protect-production-deployments-for-free-on-every-plan)

- Unauthenticated, check the Dutch root, English login, coach competition page
  and direct calendar URL. The portal should require the board password.
  The public and Studio paths should return 404. Check the headers from Terminal.

  ```sh
  board_url='https://replace-with-your-preview.vercel.app'
  for board_path in / /en/members/login /en/coaches /studio /en/members/coach/competition/calendar/1074597; do
    curl -sS -D - -o /dev/null "${board_url}${board_path}"
  done
  ```

  At the application boundary, expect `Cache-Control: private, no-store`
  and `X-Robots-Tag` on portal responses. A platform-protected URL may
  require the browser share link or authorized Vercel access for this check.
- Enter one wrong password and then the correct one. Confirm roles appear
  only after successful entry. Check both locales and all four roles, then
  save an attendance response and reload. Open the public club link from
  the portal and verify it goes to `cobranova.nl`.
- Check M18-1 standings, results, match details, source timestamp and calendar
  tab. The 18 December snapshot has no upcoming match available for a single
  event download. The NBB subscription link remains available. Check that the
  coach cannot open V14-1 and other roles cannot open the coach centre.
- Sign out of the role, then end board review. Reopen a protected path. Check
  that an incognito browser cannot see any previous session responses.
- Share the verified URL only after these checks. If using a stable Production
  alias, deploy from the staged directory with `vercel deploy --prod --cwd
  "$board_stage"` after setting Production variables. Validate the Production
  URL separately before sharing.

## Rotate access and roll back

Changing the board password invalidates the signed review cookie on a new
deployment. Update **Environment Variables**, redeploy from a verified stage
and retest. Old deployment URLs can retain their old environment settings.
Remove their share links or protection exceptions and restrict them in Vercel.
In an emergency, revoke the Redis REST token for the dedicated database to
make deployments using that token fail closed. Add the replacement token only
to the deployment you intend to reopen.

For a Preview regression, stop sharing the current URL and verify an earlier
board build or stage its commit and deploy it using the current secrets. For
a Production regression, select the last verified members-only deployment
in **Deployments → Instant Rollback**. Check the credentials and protection
on the restored deployment before reopening it. If no eligible deployment
exists, restrict access and deploy a verified revision. Never roll the board
project back to a revision of the full public site. At the end of the review,
restrict or retire the Vercel deployment and remove its Redis credentials.
[Instant Rollback](https://vercel.com/docs/instant-rollback)

## Reproduce local checks

Use Chromium installed through Playwright and local `redis-server` and
`redis-cli` binaries on PATH, or provide their absolute paths through
`COBRANOVA_TEST_REDIS_SERVER` and `COBRANOVA_TEST_REDIS_CLI`. The test
configuration starts a temporary in-memory Redis process behind a loopback
HTTPS bridge with the Upstash REST command format. Set
`COBRANOVA_TEST_BOARD_STAGE="$board_stage"` on the final command to run the
board suite against the staged build.

```sh
pnpm typecheck
pnpm lint
pnpm build
pnpm test:e2e --workers 2
pnpm exec playwright test -c playwright.members.config.ts --workers 2
pnpm exec playwright test -c playwright.studio.config.ts --workers 1
COBRANOVA_TEST_REVIEW_PASSWORD="$(openssl rand -hex 24)" \
  pnpm exec playwright test -c playwright.board.config.ts --workers 2
```


## Local release verification

TypeScript, ESLint and both the full and staged production builds passed.
Chromium passed 124 public and cinematic checks, 40 portal and Competition
Centre checks, and 24 Studio checks. The members-only suite passed seven
checks in both the full build’s members-only mode and the staged build.
The duplicate mobile rate-limit case was skipped because it exercises the
same Redis limiter. The staged build passed with the deployment mode
variable unset. Desktop and emulated mobile board-gate and coach dashboard
screenshots were inspected.

The staged tests exercised an actual local Redis server via a loopback HTTPS
REST bridge. They verified protected routes and server actions, both
languages, all four roles, Redis persistence across two Next.js processes,
session isolation, logout, expiration, and unavailable configuration.
The Studio run retained the existing `THREE.Clock` deprecation warning.
Vercel, managed Upstash, Safari and physical devices were outside the local
verification run.
