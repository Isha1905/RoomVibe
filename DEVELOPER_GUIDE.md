# 🛠️ RoomVibe Developer Guide

## Getting Started as a Developer

### Prerequisites
- Node.js 16+
- npm or yarn
- Git
- Vite knowledge (basic)
- React hooks knowledge
- Tailwind CSS familiarity

### Project Setup

```bash
# Clone & install
git clone <repo>
cd RoomVibe

# Backend setup
cd server
npm install
npm run dev              # Runs on http://localhost:5000

# Frontend setup (new terminal)
cd client
npm install
npm run dev            # Runs on http://localhost:5173 or 5174
```

### View Design System
```bash
# Once frontend is running, visit:
http://localhost:5173/showcase
```

---

## 🏗️ Architecture Overview

```
RoomVibe/
├── Frontend (React + Vite + Tailwind)
│   ├── Components
│   │   ├── UI Components (Navbar, StickyNote, SnapCard, etc.)
│   │   ├── Page Components (Dashboard, Showcase, Login, etc.)
│   │   └── Utility Components (ProtectedRoute, etc.)
│   ├── Context (State Management)
│   │   ├── AuthContext (user auth)
│   │   └── ThemeContext (theme switching)
│   └── Pages (Route pages)
├── Backend (Express + MongoDB)
│   ├── Routes (/api/auth, /api/health, etc.)
│   ├── Models (User, Room, Expense, Chore, Snap, etc.)
│   ├── Middleware (JWT auth, CORS, etc.)
│   └── Config (Database connection)
└── Database (MongoDB Atlas)
```

---

## 🧩 Component Architecture

### Design System Components (Ready to Use)

#### 1. **Navbar Component**
**Location:** `src/components/Navbar.jsx`
**Props:**
- `onLogout` (function) - Logout handler

**Usage:**
```jsx
import Navbar from './components/Navbar';

<Navbar onLogout={() => {
  logout();
  navigate('/login');
}} />
```

**Features:**
- Static positioning (sticky top)
- Logo with tagline
- 4 nav links (Snaps, Chores, Expenses, Team)
- Theme toggle button
- Logout button

---

#### 2. **StickyNote Component**
**Location:** `src/components/StickyNote.jsx`
**Props:**
```typescript
{
  title: string              // Main text
  description?: string       // Details
  assignee?: string         // Who it's for
  dueDate?: string          // When due
  status?: 'pending' | 'in-progress' | 'done'
  colorIndex?: number       // 0-4 (color variation)
  rotationIndex?: number    // 0-4 (rotation angle)
  icon?: string             // Emoji icon
}
```

**Usage:**
```jsx
import StickyNote from './components/StickyNote';

<StickyNote
  title="Take out trash"
  icon="🗑️"
  assignee="Priya"
  dueDate="Today"
  status="pending"
  colorIndex={0}
  rotationIndex={2}
/>
```

**Features:**
- Tape effect on top (::before pseudo)
- Slight rotation (2-6°)
- 5 pastel colors
- Status indicator (border-left)
- Responsive sizing

---

#### 3. **SnapCard Component**
**Location:** `src/components/SnapCard.jsx`
**Props:**
```typescript
{
  username: string          // User name
  userInitials: string      // Avatar initials (2 chars)
  caption: string           // Text description
  imageUrl?: string         // Photo URL
  colorIndex?: number       // 0-4 (user color)
  expiresIn?: number        // Hours until expiry
}
```

**Usage:**
```jsx
import { SnapCard, AddSnapCard } from './components/SnapCard';

// Existing snap
<SnapCard
  username="Aayna"
  userInitials="AA"
  caption="Cooking maggi 🍜"
  imageUrl="/uploads/snap123.jpg"
  colorIndex={0}
  expiresIn={18}  // 18 hours left
/>

// Add new snap button
<AddSnapCard onClick={handleUpload} />
```

**Features:**
- Auto-expiring timer (24h countdown)
- User avatar with initials
- Gradient overlay for text readability
- Hover effect with eye icon
- Different color per user
- Responsive sizing

---

#### 4. **ThemeToggle Component**
**Location:** `src/components/ThemeToggle.jsx`

**Usage:**
```jsx
import ThemeToggle from './components/ThemeToggle';

<ThemeToggle />
```

**Features:**
- Cycles: Light → Dark → Neon
- Emoji indicators (☀️ 🌙 ⚡)
- Saves to localStorage
- Already in Navbar

---

#### 5. **MascotIcon & SectionHeader**
**Location:** `src/components/MascotIcon.jsx`

**Usage:**
```jsx
import { MascotIcon, SectionHeader } from './components/MascotIcon';

// Individual icon
<MascotIcon type="chores" size="lg" />

// Section header with action
<SectionHeader
  title="This Week's Chores"
  mascot="chores"
  description="Sticky reminders"
  action={<button>New Chore</button>}
/>
```

**Mascot Types:**
```
vibe      🎵  (room vibe/snaps)
chores    🧹  (chores section)
money     💰  (expenses)
team      👥  (roommates)
song      🎶  (room song)
snap      📸  (snaps section)
celebrate 🎉  (celebrations)
food      🍕  (food/kitchen)
clean     ✨  (cleaning)
payment   💳  (payments)
```

**Sizes:** `sm`, `md`, `lg`, `xl`

---

## 🌓 Theme System

### How It Works

1. **ThemeProvider Wrapper** (in App.jsx)
   ```jsx
   import { ThemeProvider } from './context/ThemeContext';
   
   <ThemeProvider>
     <YourApp />
   </ThemeProvider>
   ```

2. **useTheme Hook** (in any component)
   ```jsx
   import { useTheme } from './context/ThemeContext';
   
   function MyComponent() {
     const { theme, toggleTheme, setSpecificTheme } = useTheme();
     
     return (
       <div>
         Current theme: {theme}
         <button onClick={toggleTheme}>Switch</button>
       </div>
     );
   }
   ```

3. **CSS Variables** (auto-update based on theme)
   ```css
   var(--bg-primary)
   var(--text-primary)
   var(--accent-pink)
   /* See index.css for all available */
   ```

### Theme Definitions (index.css)

```css
:root {
  /* Light theme - active by default */
  --bg-primary: #FFFAF5;
  --text-primary: #2D2D2D;
  --accent-pink: #FFD2EC;
}

html.dark {
  /* Dark theme - add class="dark" to html */
  --bg-primary: #1A1A1A;
  --text-primary: #F5F5F5;
  --accent-pink: #FF85B3;
}

html.neon {
  /* Neon theme - add class="neon" to html */
  --bg-primary: #0F0F1E;
  --text-primary: #00FFD9;
  --accent-pink: #FF006E;
}
```

---

## 🎨 CSS Variables Reference

### Background Colors
```css
var(--bg-primary)        /* Main background */
var(--bg-secondary)      /* Section BG, cards */
var(--navbar-bg)         /* Navbar background */
```

### Text Colors
```css
var(--text-primary)      /* Main text */
var(--text-secondary)    /* Secondary text, labels */
```

### Accent Colors
```css
var(--accent-pink)       /* Primary pink */
var(--accent-purple)     /* Primary purple */
var(--border-color)      /* Dividers, borders */
```

### Direct Color Variables (always same)
```css
var(--color-hot-pink)    /* #FFD2EC */
var(--color-soft-pink)   /* #F1E7F5 */
var(--color-lavender)    /* #E9CEF2 */
var(--color-sky-blue)    /* #B3D1E7 */
/* etc. - all 16 colors available */
```

---

## 📝 Building Pages

### Example: Dashboard Page

```jsx
import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { SectionHeader } from '../components/MascotIcon';
import StickyNote from '../components/StickyNote';
import { SnapCard, AddSnapCard } from '../components/SnapCard';

function Dashboard() {
  const [chores, setChores] = useState([]);
  const [snaps, setSnaps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch data from APIs
    Promise.all([
      fetch('/api/chores').then(r => r.json()),
      fetch('/api/snaps').then(r => r.json()),
    ]).then(([choreData, snapData]) => {
      setChores(choreData);
      setSnaps(snapData);
      setLoading(false);
    });
  }, []);

  return (
    <div style={{ backgroundColor: 'var(--bg-primary)' }}>
      <Navbar onLogout={logout} />

      <main className="max-w-7xl mx-auto px-6 py-12">
        
        {/* Snaps Section */}
        <SectionHeader
          title="Latest Snaps"
          mascot="snap"
          description="What's everyone up to?"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {snaps.map((snap, i) => (
            <SnapCard key={snap._id} {...snap} />
          ))}
          <AddSnapCard onClick={openUploadModal} />
        </div>

        {/* Chores Section */}
        <SectionHeader
          title="This Week's Chores"
          mascot="chores"
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {chores.map((chore, i) => (
            <StickyNote
              key={chore._id}
              title={chore.title}
              assignee={chore.assignedTo}
              status={chore.status}
              dueDate={formatDate(chore.dueDate)}
              colorIndex={i % 5}
              rotationIndex={i % 5}
              icon={getChoreIcon(chore.type)}
            />
          ))}
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
```

---

## 🔄 Integration Workflow

### Step 1: Create Page Component
```bash
# Create new page
touch src/pages/MyPage.jsx
```

### Step 2: Import Navbar & Components
```jsx
import Navbar from '../components/Navbar';
import { SectionHeader } from '../components/MascotIcon';
import StickyNote from '../components/StickyNote';
```

### Step 3: Use CSS Variables
```jsx
<div style={{ backgroundColor: 'var(--bg-primary)' }}>
  <h1 style={{ color: 'var(--text-primary)' }}>Title</h1>
</div>
```

### Step 4: Add Route to App.jsx
```jsx
<Route path="/my-page" element={<MyPage />} />
```

---

## 🧪 Testing Components

### Testing Sticky Notes
```jsx
// src/pages/TestSticky.jsx
import StickyNote from '../components/StickyNote';

function TestSticky() {
  return (
    <div className="grid grid-cols-3 gap-6 p-6">
      {[0,1,2,3,4].map(i => (
        <StickyNote
          key={i}
          title={`Task ${i}`}
          icon="🧹"
          status={['pending', 'in-progress', 'done'][i % 3]}
          colorIndex={i}
          rotationIndex={i}
        />
      ))}
    </div>
  );
}
```

### Testing Themes
```jsx
// Visit showcase and click theme toggle
http://localhost:5173/showcase
```

---

## 📋 Common Tasks

### Add New Chore (sticky note)
```jsx
<StickyNote
  title="Clean kitchen"
  description="Wipe counters and sink"
  assignee="Karan"
  dueDate="2024-01-20"
  status="pending"
  colorIndex={Math.random() * 5 | 0}
  rotationIndex={Math.random() * 5 | 0}
  icon="🧼"
/>
```

### Add New Snap
```jsx
<SnapCard
  username={user.name}
  userInitials={user.initials}
  caption="Cooking tonight 🍳"
  imageUrl={uploadedImageUrl}
  colorIndex={userColorIndex}
  expiresIn={24}
/>
```

### Display Dynamic Content by Theme
```jsx
const { theme } = useTheme();

return (
  <div>
    {theme === 'neon' && <NeonContent />}
    {theme === 'dark' && <DarkContent />}
    {theme === 'light' && <LightContent />}
  </div>
);
```

---

## 🐛 Debugging Tips

### Theme not changing?
```javascript
// Check localStorage
localStorage.getItem('room-vibe-theme')

// Check HTML class
document.documentElement.className

// Verify CSS variables
console.log(getComputedStyle(document.documentElement)
  .getPropertyValue('--bg-primary'))
```

### Component not displaying?
```javascript
// Check imports
import StickyNote from './components/StickyNote';  // ✓ Correct
import StickyNote from './StickyNote';              // ✗ Wrong

// Check props
console.log(props);
```

### Styling issues?
```javascript
// Check if using var(--*) correctly
backgroundColor: 'var(--bg-primary)'   // ✓ Correct
backgroundColor: var(--bg-primary)    // ✗ Wrong (not a string)
```

---

## 📚 File Locations Quick Reference

| What | Where |
|------|-------|
| Components | `src/components/*.jsx` |
| Pages | `src/pages/*.jsx` |
| Styles | `src/index.css` |
| Themes | `src/context/ThemeContext.jsx` |
| Auth | `src/context/AuthContext.jsx` |
| Main App | `src/App.jsx` |
| Entry | `src/main.jsx` |

---

## 🚀 Next Development Steps

1. **Build Dashboard**
   - Create `src/pages/Dashboard.jsx`
   - Fetch data from backend
   - Display with components

2. **Add Snap Upload**
   - File input component
   - FormData upload
   - Image preview

3. **Add Room Song**
   - Song search/select UI
   - Music player integration
   - Countdown timer

4. **Build Expense Tracker**
   - Expense cards
   - Settlement graph
   - Payment buttons

5. **User Profiles**
   - Trust score display
   - History timeline
   - Settings

---

## 💡 Best Practices

✅ Always wrap App with ThemeProvider
✅ Use CSS variables for all colors (not hardcoded)
✅ Import components from their full paths
✅ Use `colorIndex` prop for user-specific colors
✅ Keep components small & reusable
✅ Test components in Showcase page first
✅ Update documentation when changing components

---

**Happy coding!** 🚀
