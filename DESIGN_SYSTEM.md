# 🎨 RoomVibe Design System & Components

## Overview
RoomVibe now has a complete design system with **3 theme modes**, **pastel color palette**, and **cute components** for managing shared living.

---

## 🎨 **Color Palette (Cotton Candy Pastels)**

### Primary Colors
- **Hot Pink:** `#FFD2EC` - Primary accent
- **Soft Pink:** `#F1E7F5` - Secondary accent  
- **Lavender:** `#E9CEF2` - Calm accent
- **Light Purple:** `#F6E5FC` - Subtle background
- **Soft Blue:** `#DCEAF5` - Cool accent
- **Sky Blue:** `#B3D1E7` - Secondary cool

### Snap User Colors (Unique per user)
- **Snap Pink:** `#FFB3D9`
- **Snap Purple:** `#D8C5E8`
- **Snap Blue:** `#C7E3F0`
- **Snap Coral:** `#FFB8A3`
- **Snap Mint:** `#B8F3E6`

### Sticky Note Colors (Task indicators)
- **Sticky Yellow:** `#FFF9C4` (pending)
- **Sticky Pink:** `#FFB3D9` (in-progress)
- **Sticky Blue:** `#B3E5FC` (done)
- **Sticky Green:** `#C8E6C9` (completed)
- **Sticky Purple:** `#E1BEE7` (high priority)

---

## 🌓 **Theme System**

### Available Themes
1. **Light** (Default) - Soft pastels, white base
2. **Dark** - Dark backgrounds, light text
3. **Neon** - Vibrant neon colors on dark background

### Toggle Theme
```javascript
import { useTheme } from './context/ThemeContext';

function MyComponent() {
  const { theme, toggleTheme, setSpecificTheme } = useTheme();
  
  return (
    <button onClick={toggleTheme}>
      Switch Theme (Current: {theme})
    </button>
  );
}
```

### CSS Variables (Auto-updated per theme)
```css
var(--bg-primary)      /* Main background */
var(--bg-secondary)    /* Secondary background */
var(--text-primary)    /* Main text */
var(--text-secondary)  /* Secondary text */
var(--border-color)    /* Borders */
var(--accent-pink)     /* Pink accent */
var(--accent-purple)   /* Purple accent */
var(--navbar-bg)       /* Navbar background */
```

---

## 🧩 **Components**

### 1. **StickyNote** - Chore Cards
Displays chores as handmade sticky notes with tape effect.

```jsx
import StickyNote from './components/StickyNote';

<StickyNote
  title="Take out trash"
  description="Empty the bin"
  assignee="Priya"
  dueDate="Today"
  status="pending"        // 'pending' | 'in-progress' | 'done'
  colorIndex={0}          // 0-4 for different colors
  rotationIndex={0}       // 0-4 for different rotations (2-6°)
  icon="🗑️"
/>
```

**Features:**
- Slight rotation for natural feel (CSS transform)
- Tape effect on top (::before pseudo-element)
- Border-left indicator for status
- Color-coded by default or custom index
- Responsive width/height

---

### 2. **SnapCard** - 24h Photo Feed
Individual snap card with auto-expiring timer.

```jsx
import { SnapCard, AddSnapCard } from './components/SnapCard';

<SnapCard
  username="Aayna"
  userInitials="AA"
  caption="Cooking maggi 🍜"
  imageUrl="/path/to/image.jpg"  // Optional
  colorIndex={0}                   // Different color per user
  expiresIn={24}                   // Hours until expiry
/>

// Add new snap button
<AddSnapCard onClick={handleUpload} />
```

**Features:**
- Auto-expiring timer (24h countdown)
- User avatar with initials
- Gradient overlay for text readability
- Hover effect with eye icon
- Responsive sizing

---

### 3. **ThemeToggle** - Quick Theme Switcher
Button for cycling through themes.

```jsx
import ThemeToggle from './components/ThemeToggle';

<ThemeToggle />
```

**Features:**
- Emoji indicator (☀️ 🌙 ⚡)
- Cycles through Light → Dark → Neon → Light
- Saves to localStorage
- Smooth transitions

---

### 4. **MascotIcon** - Cute Emoji Decorations
Add personality to sections with mascot emojis.

```jsx
import { MascotIcon, SectionHeader } from './components/MascotIcon';

// Individual icon
<MascotIcon type="chores" size="lg" />

// Section header with icon
<SectionHeader
  title="This Week's Chores"
  mascot="chores"
  description="Sticky reminders"
  action={<button>New</button>}
/>
```

**Available Types:**
- `vibe` 🎵 - Room vibe/snaps
- `chores` 🧹 - Chores section
- `money` 💰 - Expenses/settlements
- `team` 👥 - Roommates
- `song` 🎶 - Room song
- `snap` 📸 - Snaps
- `celebrate` 🎉 - Celebrations
- `food` 🍕 - Food/kitchen
- `clean` ✨ - Cleaning
- `payment` 💳 - Payment reminders

**Sizes:** `sm` `md` `lg` `xl`

---

### 5. **Navbar** - Static Top Navigation
```jsx
import Navbar from './components/Navbar';

<Navbar onLogout={handleLogout} />
```

**Features:**
- Static (sticky) positioning
- Logo + brand tagline
- Quick nav links with icons
- Theme toggle
- Logout button

---

## 📄 **Layout Structure**

```
App
├── ThemeProvider (theme context)
├── AuthProvider (auth context)
└── Routes
    ├── /login
    ├── /register
    ├── /showcase (DEMO PAGE - all components)
    └── /dashboard (protected)
        ├── Navbar (static)
        └── Main Content
            ├── Hero Section
            ├── Snaps Section
            │   └── SnapCard Grid + AddSnapCard
            ├── Room Song Section
            ├── Chores Section
            │   └── StickyNote Grid
            ├── Expenses Section
            ├── Team/Trust Section
            └── Activity Feed
```

---

## 🚀 **Getting Started**

### 1. Start Frontend Dev Server
```bash
cd client
npm run dev
# Opens on http://localhost:5174 (or 5173)
```

### 2. View Showcase/Demo Page
Visit: **http://localhost:5174/showcase**

This page demonstrates:
- ✅ All 3 theme modes (click theme toggle)
- ✅ Sticky notes with different colors/rotations
- ✅ Snap cards with timer countdown
- ✅ Color palette reference
- ✅ Room song section
- ✅ Responsive layout

### 3. Use Components in Your Pages
```jsx
import Navbar from './components/Navbar';
import { SectionHeader } from './components/MascotIcon';
import StickyNote from './components/StickyNote';

function Dashboard() {
  return (
    <div>
      <Navbar onLogout={() => logout()} />
      <SectionHeader title="Chores" mascot="chores" />
      <div className="grid">
        {chores.map((chore, i) => (
          <StickyNote key={i} {...chore} />
        ))}
      </div>
    </div>
  );
}
```

---

## 🎨 **CSS Classes & Utilities**

### Sticky Notes
```css
.sticky-note                /* Base class with tape effect */
.sticky-note::before        /* Tape pseudo-element */
```

### Animations
```css
.animate-float              /* Floating mascot animation */
.animate-slide-in           /* Slide up on load */
@keyframes float            /* 3s ease-in-out infinite */
```

### Theme Variables (Tailwind)
All colors can be accessed via CSS variables:
```css
background-color: var(--bg-primary);
color: var(--text-primary);
border-color: var(--accent-pink);
```

---

## 🔄 **How Theme Switching Works**

1. **ThemeProvider** wraps entire app
2. Saves preference to `localStorage` as `room-vibe-theme`
3. Updates HTML class: `<html class="light|dark|neon">`
4. CSS updates `--bg-primary`, `--text-primary`, etc. via `:root` selectors
5. All components use `var(--*)` so they auto-update

**CSS Example:**
```css
:root {
  --bg-primary: #FFFAF5;  /* Light theme */
}

html.dark {
  --bg-primary: #1A1A1A;  /* Dark theme */
}

html.neon {
  --bg-primary: #0F0F1E;  /* Neon theme */
}

body {
  background-color: var(--bg-primary);  /* Auto-changes */
  transition: background-color 0.3s;    /* Smooth switch */
}
```

---

## 📱 **Responsive Design**

All components use Tailwind's responsive classes:
- `grid-cols-1 md:grid-cols-2 lg:grid-cols-4` - Responsive grid
- `hidden sm:inline` - Hide on mobile, show on small+
- `max-w-7xl mx-auto` - Content width constraint

---

## 🎯 **Next Steps**

1. **Build Dashboard with real data**
   - Connect to backend APIs
   - Integrate snap upload
   - Fetch chores/expenses

2. **Add Theme Switcher to User Preferences**
   - Save theme to user DB
   - Load on login

3. **Enhance Components**
   - Add snap filters/stickers
   - Music search + Spotify integration
   - Chore completion animations
   - Payment buttons

4. **Create More Pages**
   - Snap fullscreen view
   - Chore detail/history
   - Expense breakdown
   - Trust score detailed view

---

## 📚 **File Structure**

```
client/
├── src/
│   ├── components/
│   │   ├── Navbar.jsx          ← Static top nav
│   │   ├── StickyNote.jsx       ← Chore cards
│   │   ├── SnapCard.jsx         ← Photo feed cards
│   │   ├── ThemeToggle.jsx      ← Theme switcher
│   │   ├── MascotIcon.jsx       ← Cute emojis
│   │   └── ... (other components)
│   ├── context/
│   │   ├── ThemeContext.jsx     ← Theme state
│   │   ├── AuthContext.jsx      ← Auth state
│   │   └── ...
│   ├── pages/
│   │   ├── Showcase.jsx         ← DEMO PAGE
│   │   ├── Dashboard.jsx        ← Main app
│   │   ├── Login.jsx
│   │   └── Register.jsx
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css               ← Theme colors + animations
├── vite.config.js
├── package.json
└── index.html
```

---

## 💡 **Tips**

- **Test themes:** Use browser DevTools → right-click → Toggle dark mode
- **Customize colors:** Edit `index.css` `@theme` section
- **Add new mascots:** Update `MascotIcon` component with new emoji type
- **Component props:** Check component files for available props (TypeScript JSDoc)
- **Sticky note rotation:** Currently hardcoded array; make it random if needed

---

**Made with 💜 for RoomVibe!**
