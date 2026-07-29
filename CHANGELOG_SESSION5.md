# What changed in this pass (session 5)

## New features

### Room group chat (WhatsApp-style)
- `server/models/Message.js` — chat messages with `type: "chat"|"system"`
- `server/controllers/chatController.js` + `routes/chatRoutes.js`
  - `POST /api/rooms/:roomId/chat` — send a message, broadcasts via socket
  - `GET /api/rooms/:roomId/chat?before=<id>&limit=50` — paginated, newest-first
- `client/src/pages/Chat.jsx` — full chat UI:
  - Real-time via socket.io (new messages appear instantly for all users)
  - Date separators between messages from different days
  - "Load older messages" pagination when scrolling up
  - Enter to send, Shift+Enter for newline
  - Outgoing messages right-aligned in accent color; incoming left-aligned in card color

### In-app notification bell
- `server/models/Notification.js` — targeted per-user notifications with types:
  `expense_added`, `chore_assigned`, `snap_reaction`, `snap_comment`,
  `song_liked`, `song_comment`, `chat_message`, `settlement_confirmed`
- `server/utils/notificationHelper.js` — shared `createNotifications()` called
  by all controllers so notification logic lives in one place
- `server/controllers/notificationController.js` + `routes/notificationRoutes.js`
  - `GET /api/notifications` — list with unread count
  - `POST /api/notifications/mark-read` — mark all read
  - `POST /api/notifications/:id/read` — mark one read
- Notifications wired into existing controllers:
  - `expenseController` — `expense_added` on create
  - `choreController` — `chore_assigned` to the assignee
  - `snapController` — `snap_reaction` to the snap's owner (add only, not remove)
  - `songController` — `song_liked` to whoever set the song
- `client/src/context/NotificationContext.jsx` — unread count + live updates via socket
- `Navbar.jsx` rewritten — bell icon with unread badge, dropdown showing
  recent notifications with type-specific emoji icons

### Snap and song comments
- `server/models/Comment.js` — polymorphic (Snap or Song) via `refModel`+`refId`
- `server/controllers/commentController.js` + `routes/commentRoutes.js`
  - `POST/GET/DELETE /api/rooms/:roomId/comments`
- `client/src/components/CommentSection.jsx` — reusable, used by both SnapCard
  and RoomSong
- `SnapCard.jsx` — added 💬 button that expands a comment section below the card
- `RoomSong.jsx` — "View comments" toggle shows comment thread under the player

### MP3 file upload for room song
- `RoomSong.jsx` now has two tabs: "Upload MP3" and "Spotify Search"
- MP3 upload: choose any audio file → converted to base64 data URL → stored
  in `currentSong.previewUrl` → played via the same `<audio>` element as
  Spotify previews. No cloud storage or API keys needed.
- Local preview before posting (an `<audio controls>` preview so you can
  confirm it sounds right before setting it for the whole room)
- Server-side size guard: 20MB base64 limit (~15MB actual audio, ~10 min
  at 192kbps, well under MongoDB's 16MB document limit)
- `server/.env` body-parser limit bumped to `20mb` to match

### socket.io real-time infrastructure
- `client/src/context/SocketContext.jsx` — single shared connection,
  JWT auth on connect, auto-reconnect on login/logout via a custom
  `window` event dispatched by `AuthContext`
- Socket rooms: `user:{id}` for targeted notifications, `room:{id}` for
  broadcast chat messages and comment events
- `server.js` rewritten to create an `http.Server` + `socket.io` on top
  of Express (Express alone doesn't support WebSockets)

## Notes for running this version

### Client:
```
cd client && npm install && npm run dev
```
socket.io-client is now a dependency — `npm install` picks it up
automatically from package.json.

### Server:
```
cd server && npm install && npm run dev
```
socket.io is now a server dependency, also installed automatically.

The backend now uses `http.createServer(app)` + `httpServer.listen()`
instead of `app.listen()` — this is what allows socket.io to share the
same port as the REST API. No port changes, still 5000.
