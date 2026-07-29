# RoomVibe

A shared expense + chore tracker for hostel/PG roommates, with a graph-based
debt-simplification algorithm, a trust/reputation score derived from payment
and chore history, a draggable sticky-note chores corkboard, and a fun
24-hour snap + room-song feed.

Stack: **M**ongoDB + **E**xpress + **R**eact + **N**ode (MERN), Tailwind CSS v4.

See **CHANGELOG_SESSION4.md** for the most recent fixes and additions
(also check CHANGELOG_SESSION3.md and CHANGELOG_SESSION2.md for earlier
history) — worth reading if you're picking this back up after a break.

## Project structure

```
roomvibe/
├── client/                React (Vite) frontend
│   └── src/
│       ├── pages/         Login, Register, RoomSelect, Dashboard, Chores, Showcase
│       ├── components/    Navbar, StickyNote, SnapCard, DebtGraph, etc.
│       └── context/       AuthContext, ThemeContext
└── server/
    ├── algorithms/        debtSimplifier.js — the real settlement algorithm
    ├── tests/             debtSimplifier.test.js — proves it actually works
    ├── controllers/       auth, room, expense, chore, snap, user logic
    ├── models/             User, Room, Expense, Settlement, Chore, Snap
    └── routes/            REST endpoints, mostly room-scoped
```

## What's working right now

- **Auth**: register, login, JWT-protected routes, automatic redirect to
  login if a token expires mid-session
- **Rooms**: create a room (invite code shown immediately, with copy
  button), join via invite code, leave
- **Expenses + settlement algorithm**: add an expense, split it among
  roommates, and the backend automatically recomputes the minimum-transaction
  settlement plan using a real netting + greedy-matching algorithm (not a
  stub — see `server/algorithms/debtSimplifier.js`, tested in
  `server/tests/debtSimplifier.test.js`). The Expenses page shows both the
  raw debt graph and the simplified graph side by side as real SVG diagrams.
- **Chores**: create chores, mark done, displayed as a draggable sticky-note
  corkboard with a tape-on-the-corner visual effect
- **Trust score**: computed server-side from on-time payment rate, chore
  completion rate, and average payment delay — shown on the dashboard
- **Snaps**: upload a photo (compressed client-side, stored as base64),
  24h auto-expiry, caption, emoji reactions, delete your own
- **Room song**: search Spotify (needs your own free Developer credentials
  — see below), set a 24h "room vibe" song, vote, 30s preview playback
- **Theme**: "Dark Cotton Candy" — deep plum/berry/indigo background with
  saturated pink/purple accents, same color family as the original pastel
  look but with real depth. The original light pastel theme is still
  available via the theme toggle (cycles Dark → Light → Neon).
- **Expenses**: any roommate can create, edit, or delete any expense —
  except an expense locks once a settlement tied to it has been fully
  paid and confirmed by both sides
- **Settlements**: two-way acknowledgement — the payer marks "I paid",
  the receiver separately confirms "I received it", only then does it
  count as settled (and feed into the trust score's on-time-payment calc)

## What's still placeholder or unbuilt

- Snap privacy toggle (room-only vs private) — model supports it, no UI yet
- Snap archive / weekly highlights / leaderboard
- Full in-app Spotify playback (current: 30s preview clips only — full
  tracks need the Web Playback SDK, a Premium account, and full OAuth,
  a larger scope not yet built)
- Song queue (multiple songs waiting their turn)

## Running it locally

### 1. Backend

```bash
cd server
npm install
npm run dev      # uses nodemon, restarts on file changes
```

Server runs on **http://localhost:5000**.

### 2. Frontend

In a separate terminal:

```bash
cd client
npm install
npm run dev
```

Frontend runs on **http://localhost:5173**.

### 3. Run the algorithm tests (no database needed)

```bash
cd server
node tests/debtSimplifier.test.js
```

Should print 7 passing tests — this is worth running any time you touch
`algorithms/debtSimplifier.js`, since it's the project's core feature.

## Setting up MongoDB

The `.env` file in `server/` ships with a placeholder local URI. To use a
real database:

1. Create a free cluster at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. **Database Access** → create a user with a username/password
3. **Network Access** → allow `0.0.0.0/0` for development
4. **Connect** → copy the connection string into `server/.env` as `MONGO_URI`

If you're on a restrictive network/VPN and get a `querySrv ECONNREFUSED`
error, use the non-SRV connection string format from Atlas instead (plain
`mongodb://` with comma-separated hosts) — it sidesteps the DNS SRV lookup
that some networks block.

Once connected, restart the server — `/api/health` should report
`"database": "connected"`.

## Setting up Spotify (needed for room song search)

1. Go to [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard)
   and log in with any Spotify account (free tier is fine)
2. Click **Create app** — for the Redirect URI, `http://localhost:5173`
   works for now (search doesn't use it yet, but Spotify requires one)
3. Open the app you created, copy the **Client ID** and **Client Secret**
4. Paste both into `server/.env`:
   ```
   SPOTIFY_CLIENT_ID=your_client_id_here
   SPOTIFY_CLIENT_SECRET=your_client_secret_here
   ```
5. Restart the server — song search should now work

Without this, the rest of the app works fine; song search just shows a
clear "not configured" message instead of results.

## Security note

If you ever paste real credentials into a `.env` file you share with
anyone (including an AI assistant), treat them as compromised and rotate
them afterward — Atlas → Database Access → edit the user's password.
