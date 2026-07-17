# Faceless Mafia

> "Kahoot for Mafia night — join with a code, get your secret role, vote with a tap. Trust no one."

A mobile-first companion app for offline Mafia games. Everyone joins a room with a 4-letter code, roles are dealt and revealed privately with a hold-to-unmask gesture, and day voting happens in-app with server-enforced rules (dead players can't vote, no self-votes, one vote per round). Night actions stay verbal — the app is the deck of cards and the ballot box, not the whole game engine.

## Stack

- Next.js 14 (App Router, TypeScript)
- Tailwind CSS + Framer Motion
- Upstash Redis for game state (falls back to an in-memory store when `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN` aren't set, so `npm run dev` works with zero config)
- `qrcode.react` for the lobby join QR
- 2-second polling for realtime-ish state sync

## Getting started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. No environment variables are required for local development — game state is kept in memory. For production on Vercel, add an Upstash Redis integration and it will pick up `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` automatically (see `.env.example`).

## How a game works

1. **Create** — the God (host) creates a room and gets a 4-letter code + QR.
2. **Join** — players enter the code and a name on their own phones.
3. **Assign** — the God sets role counts and deals; roles are dealt with a Fisher–Yates shuffle.
4. **Reveal** — each player holds their card to unmask their role privately. Mafia see their teammates.
5. **Night** — played verbally; the God marks any kill in the evidence board.
6. **Day / Vote** — the God opens voting; alive players tap a suspect. Votes are hidden while open, tallied when closed.
7. **Elimination** — the God confirms the tally's suggestion, picks no-elimination, or triggers a revote restricted to tied players.
8. **Repeat** until the God declares a winner verbally, then reset the room for another round or end the game.

The full rule set (dead-can't-vote, self-vote blocking, per-caller state filtering, etc.) lives in the route handlers under `app/api/game`, enforced server-side rather than trusted to the client.

## Project structure

```
app/
  page.tsx                 # Landing
  join/page.tsx             # Join by code + name
  host/[code]/page.tsx      # Host lobby -> God view
  play/[code]/page.tsx      # Player lobby -> role card -> vote -> spectator
  api/game/                 # All game mutation/read routes
lib/                        # Game state, validation, per-caller view filtering
components/                 # RoleCard, VoteGrid, TallyBars, EvidenceBoard, etc.
hooks/                      # useIdentity (localStorage), useGameState (polling)
```

## Notes

- No accounts — identity is a UUID stored in `localStorage`, scoped per room code.
- Rooms expire after 24 hours (Redis TTL).
- All voting rules (dead-can't-vote, no self-votes, hidden ballots while open, etc.) are enforced in the API routes, not just the UI.
