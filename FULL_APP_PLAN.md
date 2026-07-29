# 🚀 RoomVibe Full Application - Implementation Plan

## Overview
Building a **complete, fully-functional shared expense & chore tracker** with authentication, room management, expense splitting, debt algorithm, and fun social features (snaps, room song).

---

## 🎯 Phase Breakdown

### **PHASE 1: Backend Foundation** (This turn)
- [ ] Enhance & verify Mongoose models
- [ ] Auth routes (register, login, JWT)
- [ ] Room routes (create, join, invite codes)
- [ ] User routes (profile, trust score)
- [ ] Error handling middleware

### **PHASE 2: Core Features Backend** (This turn)
- [ ] Expense CRUD routes
- [ ] Chore CRUD routes
- [ ] Snap upload/fetch routes
- [ ] Room song set/get routes
- [ ] Settlement algorithm (debt simplification)

### **PHASE 3: Frontend Pages** (This turn)
- [ ] Home/Landing page
- [ ] Auth pages (fully integrated)
- [ ] Room creation/join flow
- [ ] Main dashboard layout

### **PHASE 4: Dashboard Sections** (This turn)
- [ ] Expenses & settlements section with visualization
- [ ] Debt graphs (before/after simplification)
- [ ] Trust score display with breakdown
- [ ] Chores section (sticky notes)
- [ ] Snaps feed (24h)
- [ ] Room song section

---

## 📂 Backend Architecture

### Models (MongoDB via Mongoose)

```
User
├── _id
├── email
├── password (hashed)
├── name
├── avatar
├── rooms[] (room IDs)
├── createdAt

Room
├── _id
├── name
├── members[]
├── createdBy
├── inviteCode (unique)
├── settings
├── createdAt

Expense
├── _id
├── room
├── paidBy (user)
├── amount
├── description
├── category
├── splitAmong[] (users with amounts)
├── status (settled/pending)
├── createdAt

Settlement
├── _id (auto-generated from expenses)
├── room
├── from (user)
├── to (user)
├── amount
├── status (pending/paid)
├── createdAt

Chore
├── _id
├── room
├── title
├── description
├── assignedTo (user)
├── dueDate
├── status (pending/done)
├── completedBy (user)
├── createdAt

Snap
├── _id
├── room
├── createdBy (user)
├── caption
├── imageUrl
├── expiresAt (24h)
├── createdAt

RoomSong
├── _id
├── room
├── songName
├── artist
├── setBy (user)
├── expiresAt (24h)
├── createdAt

TrustScore
├── _id
├── user
├── room
├── onTimePayments (%)
├── choreCompletion (%)
├── avgPaymentDelay
├── score (0-100)
├── updatedAt
```

### Routes

```
AUTH
POST   /api/auth/register          - Register user
POST   /api/auth/login             - Login user
POST   /api/auth/refresh           - Refresh JWT

ROOMS
POST   /api/rooms                  - Create room
GET    /api/rooms                  - Get user's rooms
GET    /api/rooms/:id              - Get room details
POST   /api/rooms/:id/invite       - Generate invite code
POST   /api/rooms/join             - Join with invite code
PATCH  /api/rooms/:id              - Update room settings
DELETE /api/rooms/:id              - Delete room

USERS
GET    /api/users/:id              - Get user profile
GET    /api/users/:id/trust-score  - Get trust score
PATCH  /api/users/:id              - Update profile

EXPENSES
POST   /api/rooms/:id/expenses     - Create expense
GET    /api/rooms/:id/expenses     - Get room expenses
PATCH  /api/expenses/:id           - Update expense
DELETE /api/expenses/:id           - Delete expense
GET    /api/rooms/:id/settlements  - Get settlements (with algo)

CHORES
POST   /api/rooms/:id/chores       - Create chore
GET    /api/rooms/:id/chores       - Get room chores
PATCH  /api/chores/:id             - Update chore
DELETE /api/chores/:id             - Delete chore

SNAPS
POST   /api/rooms/:id/snaps        - Upload snap (with image)
GET    /api/rooms/:id/snaps        - Get active snaps
DELETE /api/snaps/:id              - Delete snap (manual)

SONG
POST   /api/rooms/:id/song         - Set room song
GET    /api/rooms/:id/song         - Get current song
DELETE /api/rooms/:id/song         - Remove song
```

---

## 🎨 Frontend Architecture

### Pages

```
1. HOME (/):
   - Landing page with login/register buttons
   - Or redirect to dashboard if logged in

2. AUTH:
   - /login - Login form
   - /register - Registration form
   - Both connected to backend

3. ROOM SELECTION (/room-select):
   - List user's rooms
   - "Create new room" button
   - "Join with code" input

4. ROOM CREATION (/create-room):
   - Room name input
   - Color selection
   - Create button

5. JOIN ROOM (/join-room):
   - Invite code input
   - Join button

6. DASHBOARD (/dashboard/:roomId):
   - Header: Room name, members, invite code
   - 7 main sections:
     a) Snaps (24h feed)
     b) Room Song (24h)
     c) Expenses & Settlements
     d) Debt Graph (before/after)
     e) Trust Scores
     f) Chores (sticky notes)
     g) Activity Feed (recent)
```

### Components (Building on existing design system)

```
NEW:
- AuthForm (login/register form)
- RoomSelector (list rooms, create/join)
- RoomCreationForm
- RoomJoinForm
- ExpenseForm (add expense)
- ExpenseList (with categories)
- SettlementList
- DebtGraph (before/after visualization)
- TrustScoreCard (individual scores)
- TrustScoreSummary (all members)
- ChoreList (with sticky notes)
- SnapFeed (with timer)
- SongSection (with controls)
- ActivityFeed

EXISTING (reuse):
- Navbar
- StickyNote
- SnapCard
- ThemeToggle
- MascotIcon
```

---

## 🔐 Authentication Flow

```
1. User visits app
   ↓
2. Not logged in? → Redirect to /login
   ↓
3. Login/Register → Backend validates, returns JWT
   ↓
4. JWT stored in localStorage
   ↓
5. All requests include JWT in Authorization header
   ↓
6. Protected routes check JWT (ProtectedRoute component)
   ↓
7. Logout → Clear JWT, redirect to login
```

---

## 💰 Expense Flow

```
User adds expense:
  "Electricity bill ₹1200 paid by Aayna"
  Split among: [Aayna, Karan, Priya, Rohan]
  ↓
Backend calculates:
  Aayna: ₹300 (paid full, owes 0)
  Karan: owes Aayna ₹300
  Priya: owes Aayna ₹300
  Rohan: owes Aayna ₹300
  ↓
Settlement algorithm simplifies:
  If circular debts exist, collapse them
  E.g., if A→B→C→A, simplify to direct paths
  ↓
Display "Settlement Summary":
  "Karan pays Aayna ₹300"
  "Priya pays Aayna ₹300"
  "Rohan pays Aayna ₹300"
```

---

## 📊 Graphs & Visualizations

### 1. **Debt Graph (Before/After)**
- Nodes: Users (circles)
- Edges: Debt relationships (arrows with amounts)
- Before: Complex web of debts
- After: Simplified with algorithm
- Show: "7 debts → 3 transactions"

**Library:** Chart.js or D3.js
**Component:** DebtGraph.jsx

### 2. **Trust Score Breakdown**
- User avatar + score (0-100)
- 3 metrics:
  - On-time payment %
  - Chore completion %
  - Avg payment delay
- Bar chart for each metric

**Library:** Chart.js
**Component:** TrustScoreCard.jsx

### 3. **Expense Breakdown**
- Pie chart: Categories (food, utilities, transport, etc.)
- Bar chart: Monthly trend
- Total spending visualization

**Library:** Chart.js
**Component:** ExpenseAnalytics.jsx

---

## 🔄 Data Flow

```
Frontend → Backend → Database → Frontend
  ↓          ↓          ↓         ↓
Input      Process    Store    Display
  ↓          ↓          ↓         ↓
Form      API Route   MongoDB   Component
  ↓          ↓          ↓         ↓
onClick    authenticate verify   re-render
           authorize   update
           calculate   return
```

---

## 🛡️ Security Considerations

- ✅ Password hashing (bcryptjs)
- ✅ JWT tokens (jsonwebtoken)
- ✅ Protected routes (ProtectedRoute component)
- ✅ CORS enabled (express-cors)
- ✅ Input validation (Mongoose schemas)
- ✅ Invite codes (unique, one-time use not enforced but can be)
- ✅ Room ownership verification (user is member)

---

## 📦 Dependencies (Already Installed)

**Backend:**
- express
- mongoose
- bcryptjs
- jsonwebtoken
- cors
- dotenv
- multer (for image upload)
- node-cron (for cleanup jobs)

**Frontend:**
- react
- react-router-dom
- axios
- tailwindcss
- react-router

**New Libraries Needed:**
- chart.js (for graphs)
- react-chartjs-2 (React wrapper)

---

## 🚀 Implementation Order

1. ✅ Backend models (verify/enhance)
2. ✅ Auth routes + middleware
3. ✅ Room routes
4. ✅ Expense routes + settlement algorithm
5. ✅ Chore routes
6. ✅ Snap routes
7. ✅ Song routes
8. ✅ Frontend auth pages
9. ✅ Room selection/creation/join
10. ✅ Dashboard layout
11. ✅ Expense section + graphs
12. ✅ Debt visualization
13. ✅ Trust scores
14. ✅ Chores integration
15. ✅ Snaps integration
16. ✅ Song integration
17. ✅ Activity feed
18. ✅ Testing & debugging

---

## 📊 Database Setup

MongoDB Atlas (already mentioned in README):
1. Create cluster
2. Add user (username/password)
3. Add network access (0.0.0.0/0 for dev)
4. Get connection string
5. Put in `.env` as `MONGO_URI`

---

## 🎯 Success Criteria

- [ ] Users can register & login
- [ ] Users can create rooms
- [ ] Users can join rooms with invite code
- [ ] Expenses can be added & split
- [ ] Debt algorithm works correctly
- [ ] Graphs display correctly
- [ ] Trust scores calculate & display
- [ ] Chores can be created & completed
- [ ] Snaps upload & display with 24h timer
- [ ] Room song can be set & displays countdown
- [ ] All sections integrated in dashboard
- [ ] Responsive on mobile/tablet/desktop
- [ ] Theme switching works across all pages
- [ ] No console errors
- [ ] API errors handled gracefully

---

## 🔍 Testing Strategy

1. **Backend:**
   - Test each route with Postman/Thunder Client
   - Verify authentication
   - Test CRUD operations
   - Test edge cases

2. **Frontend:**
   - Test form submissions
   - Test API calls
   - Test routing
   - Test component rendering
   - Test error handling

3. **Integration:**
   - End-to-end user flow
   - Multiple users in same room
   - Concurrent operations
   - Data consistency

---

## 📅 Time Estimates

- Phase 1 (Backend Foundation): 30 min
- Phase 2 (Core Features): 45 min
- Phase 3 (Frontend Pages): 30 min
- Phase 4 (Dashboard): 45 min
- **Total: ~2.5 hours for full working app**

---

## 🎉 Expected Output

A **fully-functional**, **production-ready** RoomVibe application where users can:

✅ Register & login  
✅ Create shared rooms & invite roommates  
✅ Track shared expenses with automatic splitting  
✅ See debt simplification algorithm in action  
✅ View trust scores based on payment history  
✅ Manage chores with sticky notes  
✅ Share snaps that expire in 24h  
✅ Set a room song that changes every 24h  
✅ View graphs & visualizations  
✅ Everything works on mobile, tablet, desktop  
✅ All 3 themes (Light, Dark, Neon)  

---

**Ready to build? Let's start!** 🚀
