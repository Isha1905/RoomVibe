import Navbar from '../components/Navbar';
import StickyNote from '../components/StickyNote';
import { SnapCard, AddSnapCard } from '../components/SnapCard';
import { SectionHeader, MascotIcon } from '../components/MascotIcon';

const Showcase = () => {
  const demoChores = [
    {
      _id: "demo-1",
      title: "Take out trash",
      description: "Empty the bin in the kitchen",
      assignedTo: { name: "Priya" },
      dueDate: new Date().toISOString(),
      status: "pending",
      noteColor: "pink",
      boardPosition: { x: 0, y: 0 },
    },
    {
      _id: "demo-2",
      title: "Clean bathroom",
      description: "Scrub and mop",
      assignedTo: { name: "Karan" },
      dueDate: new Date(Date.now() + 86400000).toISOString(),
      status: "pending",
      noteColor: "lavender",
      boardPosition: { x: 0, y: 0 },
    },
    {
      _id: "demo-3",
      title: "Dishes",
      description: "Wash all dishes in sink",
      assignedTo: { name: "Aanya" },
      dueDate: new Date(Date.now() - 86400000).toISOString(),
      status: "done",
      noteColor: "blue",
      boardPosition: { x: 0, y: 0 },
    },
    {
      _id: "demo-4",
      title: "Vacuum room",
      description: "Living room and bedrooms",
      assignedTo: { name: "Rohan" },
      dueDate: new Date().toISOString(),
      status: "pending",
      noteColor: "peach",
      boardPosition: { x: 0, y: 0 },
    },
    {
      _id: "demo-5",
      title: "Buy groceries",
      description: "Milk, eggs, bread, veggies",
      assignedTo: { name: "Saanvi" },
      dueDate: new Date().toISOString(),
      status: "pending",
      noteColor: "pink",
      boardPosition: { x: 0, y: 0 },
    },
  ];

  const demoSnaps = [
    {
      _id: "demo-snap-1",
      user: { _id: "u1", name: "Aanya" },
      caption: "Cooking maggi 🍜",
      imageUrl: null,
      expiresAt: new Date(Date.now() + 22 * 3600000).toISOString(),
      reactions: [],
    },
    {
      _id: "demo-snap-2",
      user: { _id: "u2", name: "Karan" },
      caption: "Room cleaned ✨",
      imageUrl: null,
      expiresAt: new Date(Date.now() + 19 * 3600000).toISOString(),
      reactions: [{ user: "u3", emoji: "🔥" }],
    },
    {
      _id: "demo-snap-3",
      user: { _id: "u3", name: "Priya" },
      caption: "Movie night 🎬",
      imageUrl: null,
      expiresAt: new Date(Date.now() + 15 * 3600000).toISOString(),
      reactions: [{ user: "u1", emoji: "❤️" }, { user: "u2", emoji: "❤️" }],
    },
  ];

  return (
    <div style={{ backgroundColor: 'var(--bg-primary)', minHeight: '100vh' }}>
      <Navbar />

      {/* Hero Section */}
      <section className="py-16 px-6 text-center" style={{ backgroundColor: 'var(--bg-secondary)' }}>
        <div className="max-w-3xl mx-auto">
          <MascotIcon type="vibe" size="xl" />
          <h1
            className="text-4xl md:text-5xl font-bold mt-4 mb-4"
            style={{
              background: 'linear-gradient(135deg, var(--accent-pink), var(--accent-lavender))',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Welcome to RoomVibe
          </h1>
          <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>
            Share your vibe, manage chores, split expenses, build trust
          </p>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Snaps Section */}
        <section id="snaps" className="mb-16">
          <SectionHeader
            title="Latest Snaps"
            mascot="snap"
            description="What's everyone up to? (24h)"
            action={
              <button
                className="px-4 py-2 rounded-lg font-semibold text-white hover:opacity-80 transition-opacity"
                style={{ backgroundColor: 'var(--accent-pink)' }}
              >
                <MascotIcon type="snap" size="sm" /> New Snap
              </button>
            }
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {demoSnaps.map((snap, idx) => (
              <SnapCard key={snap._id} snap={snap} currentUserId="u1" colorIndex={idx} />
            ))}
            <AddSnapCard onClick={() => alert('Upload snap functionality')} />
          </div>
        </section>

        {/* Chores Section */}
        <section id="chores" className="mb-16">
          <SectionHeader
            title="This Week's Chores"
            mascot="chores"
            description="Sticky reminders for your room"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 justify-items-center">
            {demoChores.map((chore) => (
              <StickyNote key={chore._id} chore={chore} draggable={false} />
            ))}
          </div>
        </section>

        {/* Room Song Section */}
        <section id="song" className="mb-16">
          <SectionHeader title="Room's Song Right Now" mascot="song" />
          <div
            className="p-8 rounded-2xl shadow-lg flex items-center justify-between"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              borderLeft: '4px solid',
              borderLeftColor: 'var(--accent-pink)',
            }}
          >
            <div className="flex items-center gap-6 flex-1">
              <div
                className="w-20 h-20 rounded-lg flex items-center justify-center text-4xl"
                style={{ backgroundColor: 'var(--accent-lavender)' }}
              >
                🎵
              </div>
              <div>
                <h3 className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>
                  Kesariya
                </h3>
                <p style={{ color: 'var(--text-secondary)' }}>Arijit Singh</p>
                <p className="text-sm mt-2" style={{ color: 'var(--text-secondary)' }}>
                  Set by Aayna • plays on open for 18h left
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                className="px-4 py-2 rounded-lg font-semibold text-white hover:opacity-80"
                style={{ backgroundColor: 'var(--accent-pink)' }}
              >
                ▶️ Play
              </button>
              <button
                className="px-4 py-2 rounded-lg font-semibold"
                style={{
                  backgroundColor: 'var(--bg-primary)',
                  color: 'var(--accent-pink)',
                  border: '2px solid var(--accent-pink)',
                }}
              >
                Change
              </button>
            </div>
          </div>
        </section>

        {/* Color Palette Demo */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--text-primary)' }}>
            Color Palette
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {["candy-pink", "candy-blush", "candy-lavender", "candy-lilac", "candy-powder", "candy-sky"].map(
              (color) => (
                <div
                  key={color}
                  className="h-24 rounded-lg shadow-md flex items-center justify-center font-medium"
                  style={{ backgroundColor: `var(--color-${color})`, color: "var(--color-candy-text)" }}
                >
                  <span className="text-center text-xs">--{color}</span>
                </div>
              )
            )}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer
        className="py-8 text-center mt-16 border-t"
        style={{
          borderTopColor: 'var(--border-color)',
          backgroundColor: 'var(--bg-secondary)',
        }}
      >
        <p style={{ color: 'var(--text-secondary)' }}>
          Made with <span className="text-pink-500">💜</span> by RoomVibe
        </p>
      </footer>
    </div>
  );
};

export default Showcase;
