# Booklynk EV Rider

React Native + Expo (SDK 57) + TypeScript mobile app for the RIDER role
only. Consumes the existing Booklynk EV FastAPI backend at
`../../backend` — this app has no backend or database of its own, and
implements no Investor/Business/Admin/Super Admin functionality.

**Status**: feature-complete for the RIDER role — auth, profile, KYC
documents, EV discovery/booking, jobs marketplace, trips (with a real
device-GPS foundation), earnings, payments (UI-ready, no gateway
integrated yet — see below), notifications (permission + deep-link
architecture, no backend to send any yet), support (FAQ + ticket UI,
no backend to submit to yet), and settings (theme, language structure,
privacy/terms). Every screen reads real data from the backend or
honestly says a backend capability doesn't exist yet — nothing is
mocked.

## Setup

```bash
cd mobile/rider-app
npm install
cp .env.example .env.local
```

## Environment variables

| Variable | Description |
|---|---|
| `EXPO_PUBLIC_API_URL` | Base URL of the Booklynk EV backend. Must be prefixed `EXPO_PUBLIC_` to be readable at runtime (see [Expo's env var docs](https://docs.expo.dev/guides/environment-variables/)). No secrets belong in an `EXPO_PUBLIC_` variable — it's bundled into the client. |

For local development this is read from `.env.local` (gitignored — only
`.env.example` is tracked). For an EAS build, each build profile in
`eas.json` sets it explicitly instead — see "Production build process"
below. `src/api/client.ts` fails fast at startup if this is unset
outside of local dev, rather than silently falling back to localhost.

## Development commands

```bash
npm start        # Expo dev server — scan the QR code with Expo Go, or press a/i/w
npm run android  # Open on a connected Android device/emulator
npm run ios      # Open on an iOS simulator (macOS only)
npm run web      # Open in a browser — fastest way to sanity-check UI changes
npm run lint     # ESLint (expo lint)
npx tsc --noEmit # TypeScript check
```

## Backend URL configuration

Run the backend first (from the repo root):

```bash
docker compose -f docker/docker-compose.yml up -d
```

This serves the API at `http://localhost:8000`, matching this app's
`.env.example` default. On a physical device (not a simulator/emulator),
`localhost` refers to the device itself, not your dev machine — use
your machine's LAN IP instead (e.g. `http://192.168.1.23:8000`) and
make sure the backend's `CORS_ORIGINS` allows it if it ever becomes
relevant (native apps aren't subject to browser CORS, but keep this in
mind if a web build is used for testing).

## Android development

Requires Android Studio (for an emulator) or a physical device with
[Expo Go](https://expo.dev/go) installed. `npm run android` opens the
Expo dev server and launches the app on the first available
device/emulator.

## iOS development

Requires macOS + Xcode (for a simulator) or a physical device with
Expo Go installed. `npm run ios` opens the Expo dev server and launches
the iOS Simulator. On Windows/Linux, use Expo Go on a physical device
via the QR code from `npm start` instead.

## Expo setup

This project uses Expo Router (file-based routing) with routes in
`app/`. Shared code lives in `src/` (`api/`, `components/`, `constants/`,
`hooks/`, `services/`, `store/`, `theme/`, `types/`, `utils/`) — import
it via the `@/` path alias (e.g. `import { Button } from "@/components"`).

## Production build process

Builds are done via [EAS Build](https://docs.expo.dev/build/introduction/),
configured in `eas.json` with three profiles:

- **development** — internal distribution, dev client, points at
  `http://localhost:8000` (only useful with a simulator or a device on
  the same machine/network as the backend — see the LAN IP note above).
- **preview** — internal distribution (an installable build for
  testing, not a store submission), points at a staging API URL.
- **production** — the store-ready build, points at the production API
  URL.

The staging/production URLs in `eas.json` are placeholders
(`*.example.com`) — replace them with the real hosts before building.

```bash
npx eas login                       # once, links this machine to your Expo account
npx eas build:configure             # once, links this project (writes extra.eas.projectId to app.json)
npx eas build --profile preview --platform android    # or ios / all
npx eas build --profile production --platform android # or ios / all
```

Every build profile bakes in its own `EXPO_PUBLIC_API_URL` at build
time — there is no runtime environment switch inside the shipped app,
so building with the right profile for the target environment matters.

**Submission to the app stores is a separate, explicit step**
(`npx eas submit`) and is never run automatically as part of a build —
review a production build before submitting it.

## Testing

No automated test suite exists in this project yet (no Jest/Vitest
config, no `*.test.*` files) — `npx tsc --noEmit` and `npm run lint`
are the only automated checks today. Every phase of this app has
instead been verified by running it live against the real backend
(registering a test rider, exercising the flow, then cleaning up the
test data) — see the project's phase history for what was verified
when.
