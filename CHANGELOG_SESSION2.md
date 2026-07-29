# What changed in this pass

This picks up from the zip you uploaded. Rather than build new features on
top of a shaky foundation, this pass focused on finding and fixing every
bug that was silently breaking core functionality, then adding the chores
corkboard + Cotton Candy theme you asked for. Full feature list (snaps,
reactions, song/Spotify, leaderboards) comes next, once you've confirmed
this foundation actually works for you.

## Critical bugs fixed

1. **Auth was broken for every protected route except `/auth/me`.**
   `authMiddleware.js` only set `req.userId`, but `roomController.js`,
   `expenseController.js`, `snapController.js`, and `userController.js`
   all read `req.user.id`. This means creating a room, joining a room,
   creating an expense, and posting a snap would all throw a 500 error —
   this is almost certainly why you couldn't find a working "join group"
   or "expenses" section. Fixed by having the middleware set both shapes.

2. **The settlement algorithm did nothing.** The function named
   `simplifyDebts` just re-listed every raw debt unchanged — no netting,
   no transaction reduction, despite being your headline resume feature.
   Replaced with a real implementation in `server/algorithms/debtSimplifier.js`:
   nets all pairwise debts to one balance per person, then greedily
   matches debtors against creditors via two max-heaps (built from
   scratch, no dependency) to minimize transaction count. Proven correct
   with 7 passing tests in `server/tests/debtSimplifier.test.js`, including
   a money-conservation check and the n-1 transaction upper bound. Run it
   yourself with `node tests/debtSimplifier.test.js` from inside `server/`.

3. **Dead navigation links.** `Navbar.jsx` used `href="#snaps"` style
   anchor links instead of real routes — clicking them did nothing, since
   no matching `id` existed anywhere in the DOM. Replaced with real
   `react-router-dom` `NavLink`s to actual pages.

4. **Broken redirect after login/register.** Both sent users straight to
   `/dashboard`, skipping room selection — meaning a brand-new user with
   no room would land on a dashboard showing fake placeholder room data.
   Now redirects to `/room-select` instead.

5. **`RoomSelect.jsx` navigated to a route that didn't exist.** It called
   `navigate('/dashboard/${roomId}')`, but no such parameterized route was
   ever registered in `App.jsx` — this would have produced a blank screen.
   Fixed to navigate to `/dashboard`.

6. **Side effect during render in `Home.jsx`.** It called `navigate()`
   directly in the render body instead of inside `useEffect`, which React
   explicitly disallows (can cause update-during-render errors). Fixed,
   and `Home.jsx` is now actually wired in as the `/` route (it wasn't
   reachable from any route before).

7. **`DebtGraph.jsx` assumed the wrong data shape** (`Object.keys()` /
   `key.split('->')` on what the real algorithm returns as proper arrays
   of `{from, to, amount}` objects). Rewritten to match, plus now shows
   raw/simplified/saved transaction counts as actual stats.

8. **Five files referenced CSS variables that didn't exist**
   (`--accent-purple`, `--color-hot-pink`, `bg-room-pink`, etc. — leftover
   from a previous palette). These would have silently rendered as
   unstyled/invisible elements. Found and fixed across `DebtGraph.jsx`,
   `Showcase.jsx`, `Home.jsx`, `RoomSelect.jsx`, `AuthLayout.jsx`,
   `Login.jsx`, `Register.jsx`, and `ProtectedRoute.jsx`.

9. **`StickyNote.jsx`/`Showcase.jsx` prop mismatch** — Showcase passed
   old flat props (`title`, `assignee`, `colorIndex`) to a component now
   expecting a single `chore` object. Fixed by adding a `draggable` toggle
   to `StickyNote` so it works both as a static showcase card and as a
   real draggable corkboard note.

## What's new

- **Cotton Candy palette**, hex-matched to your reference image, replacing
  the previous (slightly different) pastel values.
- **Chores corkboard** (`pages/Chores.jsx`) — draggable sticky notes with
  a tape effect, cycling through 4 pastel colors, overdue dates highlighted.
  Currently using placeholder data; wiring to the real `/chores` API
  (already present in `choreController.js`) is a mechanical next step.
- **`updateChorePosition` endpoint** added server-side so drag positions
  can persist (`PATCH /api/rooms/:roomId/chores/:choreId/position`).
- **Chore model** gained `description`, `noteColor`, and `boardPosition`
  fields to support the corkboard UI.
- Fredoka font added (rounded display font, matches the cute reference
  site) alongside the existing Poppins body font.

## Still placeholder / not yet built

- Snap reactions, comments, privacy setting, archive, leaderboard
- Song feature: voting/queue/history, Spotify search (needs you to
  register a Spotify Developer app — that account creation step can't be
  done on my end)
- Real data wiring for Dashboard and Chores (currently placeholder arrays,
  clearly marked in each file)

## Security note

Your MongoDB Atlas password was visible in plaintext in the `.env` file
you uploaded. It's been removed from this zip, but since it was exposed
in this conversation, please rotate it in Atlas → Database Access once
you're back at your machine.
