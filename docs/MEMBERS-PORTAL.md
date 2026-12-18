# CobraNova Members Portal

The members portal is a bilingual board demonstration. The rosters,
training schedules, responses and membership counts use fictional data.
The coach’s separate Competition Centre uses public NBB data. Run the full
prototype locally or follow the [Vercel runbook](VERCEL-DEPLOYMENT.md) for a
board-password-gated, members-only deployment.

## Start the demo

Run the following from the repository root. The key stays in the server
process environment and lasts for that run.

```sh
COBRANOVA_MEMBERS_DEMO=1 \
COBRANOVA_DEMO_SESSION_SECRET="$(openssl rand -hex 32)" \
COBRANOVA_DEMO_HTTP_LOOPBACK=1 \
pnpm dev
```

Open [Members Login](http://127.0.0.1:3000/en/members/login) or
[Ledenlogin](http://127.0.0.1:3000/nl/members/login). To demo the production
build, run `pnpm build` and use the same environment variables with
`pnpm start --hostname 127.0.0.1`.

| Variable | Setting |
| --- | --- |
| `COBRANOVA_MEMBERS_DEMO` | Set to `1` to enable the demo. Default is disabled. |
| `COBRANOVA_DEMO_SESSION_SECRET` | A randomly generated 32-byte key represented by 64 hex characters. Keep it server-only. |
| `COBRANOVA_DEMO_SESSION_SECONDS` | Optional lifetime in seconds. Defaults to 7,200 and accepts 1–28,800. |
| `COBRANOVA_DEMO_HTTP_LOOPBACK` | Set to `1` only for local HTTP on a loopback host. The default sets Secure cookies. |

[.env.example](../.env.example) contains safe defaults. A missing or invalid
configuration disables sign-in and protected data at runtime, even after a
production build. The public entry stays visible and shows a localized
unavailable message. Bind the HTTP demo to loopback.

## Demo accounts and role permissions

Select a role on the login screen for one-click access. For the credential
form, the shared fictional password is `CobraNova-Demo-06A`.

| Role | Fictional email | Dashboard suffix | Permissions |
| --- | --- | --- | --- |
| Member | `member@example.test` | `/members/member` | Alex Demo’s team, schedule, attendance overview and profile. Save Alex’s availability and read club announcements. |
| Parent / Guardian | `parent@example.test` | `/members/parent` | River Demo and Sam Demo, their teams and schedules. Save their availability and read club announcements. |
| Coach | `coach@example.test` | `/members/coach` | Jordan Demo, fictional Head Coach of CobraNova M18-1. Open `/members/coach/competition` for official competition information. Read the sample roster, training and scrimmage schedule and seeded availability. Register attendance for assigned demo players and open the training plan, resources, announcements and profile. |
| Board / Administrator | `board@example.test` | `/members/board` | Read illustrative membership counts, team and coach coverage, membership and operations previews, and announcements. |

Use the `/en` or `/nl` prefix with each dashboard path. An authenticated
visit to `/members` opens that account’s dashboard. An unauthenticated
visit to a protected route opens the localized login. A role or resource
outside the active account’s scope shows an access message inside its own
portal shell.

Availability and attendance changes last for the current sign-in session.
Other demo browsers and roles have independent sessions. The coach’s player
availability overview uses seed responses. Sign-out and expiration discard access to those edits. A local server restart
clears in-memory sessions. Redis-backed sessions survive an application restart
until they expire or are revoked.

## Board walkthrough

1. Open the public homepage on desktop and mobile. Use the header, hub
   or mobile menu to reach member login. Use **Public website** to return
   directly to the hub.
2. On login, switch between English and Dutch. Reveal and hide the demo
   password, submit an invalid demo credential and check the error. Sign in
   with the member role shortcut.
3. As the member, check the team, attendance summary and profile. Filter the
   schedule to matches and change availability. Reload and verify the selection.
   Open an announcement.
4. Sign out and choose the parent role. Open each linked player, check team
   and schedule, and confirm availability. The URL
   `/en/members/parent/children/alex` should show the access message.
5. Sign out and choose the coach role. Check the greeting, branded fallback
   and localized profile. Open M18-1 and review its demo roster. Record
   attendance, reload and preview the training plan and coaching resources.
   The URLs `/en/members/coach/teams/v14-1` and `/en/members/coach/teams/senior`
   should show the access message. Open **Competition Centre** and review the
   NBB fixtures and standings separately from the demo coaching tools.
6. Sign out and choose the board role. Review the fictional counts, coach
   coverage and operational checklist. Confirm the demo label stays visible
   and that membership is a read-only preview.
7. With the demo disabled, open a protected URL and confirm that login shows
   the unavailable state without account controls.

Review the login and every role in both screen sizes. Check tab order and
focus visibility, mobile navigation, long Dutch labels, and return-to-hub
behavior. Visual and manual acceptance remain a board review step.

## Implementation and visual continuity

- `src/app/[locale]/members/` handles login, protected portal routes,
  localization and route-level access messages.
- `src/members/routes.ts` defines the roles and allowed sections.
  `src/members/messages.ts` supplies next-intl interface copy.
- `src/members/server/` contains runtime configuration, signed server
  sessions, authorization rules, fictional fixtures, scoped repository
  operations and validated Server Actions. Browser inputs supply resource
  identifiers and proposed values. The session and repository determine
  permission.
- `src/members/components/` provides the shared branding, authenticated
  navigation, dashboard, schedule and forms. The portal shares the
  public fonts, spacing, border tokens and cyan-blue and orange. Portal
  differences are compact dashboard type, a sidebar and action controls.
  The full local portal uses existing campaign photography for other demo
  roles. The board deployment uses the supplied CobraNova logo. The coach
  workspace uses an independent fictional profile and server-side team assignment.
- `playwright.members.config.ts` tests the production build with separate
  enabled, disabled, missing-secret and short-session configurations.

Run the dedicated checks after building. Set the optional screenshot output
directory to capture homepage, login and each dashboard in both viewports.

```sh
pnpm typecheck
pnpm lint
pnpm build
pnpm test:e2e --workers 2
pnpm exec playwright test -c playwright.studio.config.ts --workers 2
COBRANOVA_PORTAL_SCREENSHOTS=test-results/portal-visual \
  pnpm exec playwright test -c playwright.members.config.ts --workers 2
```

## Production requirements

Anyone with access to an enabled demo can choose any demo role. Keep it on
loopback or in a separately access-controlled review environment. Replacing
demo authentication requires identity proofing, account lifecycle and recovery,
an audited role assignment process, credential policy, rate limiting, and
session revocation across instances. Use HTTPS and evaluate the deployment’s
origin, host validation and session settings.

The local in-memory store holds up to 256 active demo sessions. Redis shares
short-lived session state across server instances. The demo has no cross-role
synchronization, audit log or durable history.
Choose persistence and an authorization model before adding real club
records. Determine the lawful basis, guardian relationships and consent,
minimum necessary data, retention and deletion, member access rights,
audit and incident procedures, and protections appropriate for minors.

Confirm portrait and photographer rights with the club before public
distribution. The current approval covers Giuseppe’s portrait in this
prototype. See [Assets](ASSETS.md) for directory portrait sources and policy.

Recovery and membership information links show demo explanations. Member
registration, invitations, email, payments, financial reporting and live
scheduling are outside the milestone. Future work can replace the fixture
repository and session provider while retaining localized views and role
boundaries. Verify supplied media usage rights before public distribution.

## Lessons from cinematic development

Protect approved visual and behavioral baselines. Isolate work by route and
feature so approved rendering, handoff and Studio calibration stay available
for comparison. Prioritize visual inspection and manual acceptance over
test counts. Demonstrate the smallest genuine workflow before investing in
production infrastructure.

## Milestone 0.6A verification record

TypeScript, ESLint and the production build passed. Playwright Chromium
passed 26 portal checks, 32 production public-site and cinematic checks, and
24 development Studio checks. Portal coverage includes both locales,
desktop and touch-mobile viewports, session expiration and revocation,
disabled and misconfigured environments, and resource permissions on reads
and writes.

The twelve final captures in `test-results/portal-visual/` were visually
checked for branding, typography, image framing and responsive layout.
Pre-change homepage captures are in its `reference/` subdirectory. Those
reference captures use the existing development server and include its
development indicators. An additional Dutch smoke check at 320 CSS pixels
covered all four dashboards, keyboard skip-to-content and login from the
mobile menu during the introduction. The portal visual and narrow-viewport
checks reported no browser errors. Safari and physical devices were outside
this verification run.

## Milestone 0.6B verification record

The desktop and mobile Coaches & Board, coach dashboard and profile captures
are in `graphics/review/milestone-0.6b/`. The `reference/` subdirectory holds
the matching homepage and portal captures. Set
`COBRANOVA_06B_SCREENSHOTS=graphics/review/milestone-0.6b` in the public and
members Playwright runs to regenerate the six milestone screenshots.

Both localized profile workflows passed, including signing in after visiting
the protected profile as a guest. The coach can read and register attendance
for V14-1 demo players. The checks reject U18 and senior roster access and
out-of-scope attendance changes. The directory and portal visual checks
reported zero browser console errors in desktop and mobile Chromium.

## Milestone 0.6C competition data

The coach overview includes the source-labelled V14-1 result, next fixture,
standing and form. The dedicated view and the iCalendar export are available
only after coach and assigned-team checks. Both the English
`/en/members/coach/competition` and Dutch `/nl/members/coach/competition`
paths use the same verified 2026–2027 mapping. See the [NBB integration
handoff](NBB-INTEGRATION.md) for live and offline modes, source limitations
and manual acceptance.

## Milestone 0.9 online board review

This release replaces the private personalized coach account with fictional
Head Coach Jordan Demo (`coach@example.test`), assigned only to CobraNova
M18-1. The workspace uses the U18 demo roster, training and scrimmages.
The parent and board views retain their V14-1 demo fixtures. A branded
fallback identifies the coach workspace while a fictional portrait is pending.
The public directory retains Giuseppe’s verified public profile.

The deployment adds a board-password gate before the four role choices.
Signing out of a role allows switching roles during the current review.
Ending the board review revokes the grant and clears the role session.
Role responses remain private to each demo session and expire with it.
The members-only release requires shared Redis and uses the packaged NBB
schedule and standings by default. See [Vercel deployment](VERCEL-DEPLOYMENT.md)
and [NBB integration](NBB-INTEGRATION.md). Earlier sections document their
respective milestones.
