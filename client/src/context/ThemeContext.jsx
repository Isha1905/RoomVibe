import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

// "dark" here means our new default Dark Cotton Candy palette (deep
// plum/berry/indigo) — NOT a black/grayscale dark mode. "light" is the
// original soft pastel look, kept available via the toggle.
export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('room-vibe-theme');
    return saved || 'dark';
  });

  useEffect(() => {
    const html = document.documentElement;

    // Remove all theme classes, then always add the current one explicitly.
    // (Previously this skipped adding a class for "light" on the assumption
    // that :root === light; now :root === dark, so every theme — including
    // light — needs its class added for the right CSS block to apply.)
    html.classList.remove('light', 'dark', 'neon');
    html.classList.add(theme);

    localStorage.setItem('room-vibe-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const themes = ['dark', 'light', 'neon'];
      const currentIndex = themes.indexOf(prev);
      return themes[(currentIndex + 1) % themes.length];
    });
  };

  const setSpecificTheme = (themeName) => {
    if (['light', 'dark', 'neon'].includes(themeName)) {
      setTheme(themeName);
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setSpecificTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};
