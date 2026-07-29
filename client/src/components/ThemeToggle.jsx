import { useTheme } from "../context/ThemeContext";

const THEMES = [
  { name: "light", emoji: "☀️", label: "Light" },
  { name: "dark", emoji: "🌙", label: "Dark" },
  { name: "neon", emoji: "⚡", label: "Neon" },
];

export const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();
  const current = THEMES.find((t) => t.name === theme) || THEMES[0];

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-full transition-opacity hover:opacity-85"
      style={{ backgroundColor: "var(--accent-pink)" }}
      title={`Theme: ${current.label} — click to cycle`}
    >
      <span className="text-lg">{current.emoji}</span>
    </button>
  );
};

export default ThemeToggle;
