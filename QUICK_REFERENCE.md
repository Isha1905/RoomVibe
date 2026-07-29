# 🎨 RoomVibe Design System - Quick Reference

## 🌐 Live Demo
**Showcase Page:** http://localhost:5173/showcase
- ✅ Try all 3 themes (click theme toggle in navbar)
- ✅ See sticky notes, snap cards, color palette
- ✅ Responsive layout examples

---

## 🎨 Colors You Requested

### Cotton Candy Pastel
```
Hot Pink:      #FFD2EC  ← Primary
Soft Pink:     #F1E7F5
Lavender:      #E9CEF2
Light Purple:  #F6E5FC
Soft Blue:     #DCEAF5
Sky Blue:      #B3D1E7
```

---

## 🧩 Components Ready to Use

### 1️⃣ **StickyNote** (Chores)
```jsx
<StickyNote
  title="Take out trash"
  icon="🗑️"
  assignee="Priya"
  status="pending"
  colorIndex={0}        // 0-4
  rotationIndex={0}     // Slight rotation 2-6°
/>
```
✨ Features: Tape effect, rotation, status indicator

### 2️⃣ **SnapCard** (24h Feed)
```jsx
<SnapCard
  username="Aayna"
  userInitials="AA"
  caption="Cooking maggi 🍜"
  colorIndex={0}        // Different color per user
  expiresIn={24}        // Auto-countdown timer
/>
```
✨ Features: Auto-expiring, color per user, hover effects

### 3️⃣ **Navbar** (Static)
```jsx
<Navbar onLogout={handleLogout} />
```
✨ Features: Logo, nav links, theme toggle, logout

### 4️⃣ **ThemeToggle**
```jsx
<ThemeToggle />  // Cycles Light → Dark → Neon
```
✨ Features: Emoji indicators, localStorage saving

### 5️⃣ **MascotIcon** (Cute Emojis)
```jsx
<MascotIcon type="chores" size="lg" />
// Types: vibe, chores, money, team, song, snap, etc.
```

### 6️⃣ **SectionHeader**
```jsx
<SectionHeader
  title="This Week's Chores"
  mascot="chores"
  description="Sticky reminders"
/>
```

---

## 🌓 Theme System

### Available Themes
| Name | Vibe | Background |
|------|------|------------|
| **Light** (default) | Soft pastels | #FFFAF5 |
| **Dark** | Calm & sleek | #1A1A1A |
| **Neon** | Vibrant & fun | #0F0F1E |

### How to Use
```javascript
import { useTheme } from './context/ThemeContext';

function MyComponent() {
  const { theme, toggleTheme } = useTheme();
  
  return (
    <button onClick={toggleTheme}>
      Current: {theme}
    </button>
  );
}
```

---

## 🎯 CSS Variables (Auto-update per theme)

```css
var(--bg-primary)      /* Main background */
var(--bg-secondary)    /* Secondary BG */
var(--text-primary)    /* Main text */
var(--text-secondary)  /* Secondary text */
var(--border-color)    /* Border/divider */
var(--accent-pink)     /* Pink accent */
var(--accent-purple)   /* Purple accent */
var(--navbar-bg)       /* Navbar BG */
```

Example usage:
```jsx
<div style={{ backgroundColor: 'var(--bg-primary)' }}>
  Content auto-changes with theme!
</div>
```

---

## 📁 Files Created

```
✅ src/components/
   ├── Navbar.jsx          (static top nav)
   ├── StickyNote.jsx      (chore cards)
   ├── SnapCard.jsx        (photo feed)
   ├── ThemeToggle.jsx     (theme switcher)
   └── MascotIcon.jsx      (cute emojis)

✅ src/context/
   └── ThemeContext.jsx    (theme state & toggle)

✅ src/pages/
   └── Showcase.jsx        (DEMO PAGE - try it!)

✅ src/index.css           (colors + animations + themes)

✅ DESIGN_SYSTEM.md        (full documentation)
```

---

## 🚀 Quick Start

1. **Start frontend**
   ```bash
   cd client && npm run dev
   ```

2. **Visit showcase**
   ```
   http://localhost:5173/showcase
   ```

3. **Try theme toggle**
   - Click ☀️ button in navbar
   - Cycles: Light → Dark → Neon

4. **Use components in your pages**
   ```jsx
   import Navbar from './components/Navbar';
   import StickyNote from './components/StickyNote';
   
   function Dashboard() {
     return (
       <>
         <Navbar />
         <StickyNote title="Task" icon="🧹" />
       </>
     );
   }
   ```

---

## 💡 Design Highlights

✨ **Sticky Notes**
- Realistic tape effect on top
- Slight rotation (2-6°) for handmade feel
- 5 pastel colors
- Status indicator (left border)

✨ **Snap Cards**
- Different pastel per user
- Auto-expiring 24h timer
- Gradient overlay for readability
- Hover effect with eye icon

✨ **Themes**
- 3 complete color schemes
- Smooth 0.3s transitions
- Saved to localStorage
- Dark mode for eyes 👀

✨ **Mascot Emojis**
- 10+ icon types (chores, money, team, etc.)
- 4 sizes (sm, md, lg, xl)
- Section headers with descriptions
- Floating animation (optional)

---

## 🎓 For Dashboard Integration

When building the actual dashboard:

1. **Import & wrap with ThemeProvider** (already done in App.jsx)
2. **Use Navbar on every page**
3. **Replace Showcase demo data with real API calls**
4. **Use CSS variables for dynamic styling**
5. **Combine components in grid layouts**

Example:
```jsx
function Dashboard() {
  const [chores, setChores] = useState([]);
  
  useEffect(() => {
    fetchChores().then(setChores);
  }, []);

  return (
    <>
      <Navbar />
      <SectionHeader title="Chores" mascot="chores" />
      <div className="grid grid-cols-3 gap-6">
        {chores.map((c, i) => (
          <StickyNote 
            key={i}
            title={c.title}
            assignee={c.assignee}
            status={c.status}
            colorIndex={i % 5}
          />
        ))}
      </div>
    </>
  );
}
```

---

## 📞 Questions?

- Check **DESIGN_SYSTEM.md** for detailed docs
- View **Showcase.jsx** for component examples
- Edit **index.css** to customize colors
- Adjust **ThemeContext.jsx** for theme logic

---

**All set! Theme system + components ready. What should we build next?** 🚀
