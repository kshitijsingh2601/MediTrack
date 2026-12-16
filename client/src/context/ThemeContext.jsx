import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const ThemeContext = createContext(null);

const initial = () => {
  const saved = localStorage.getItem('dosey_theme');
  if (saved) return saved;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(initial);

  useEffect(() => {
    document.documentElement.setAttribute('data-bs-theme', theme);
    localStorage.setItem('dosey_theme', theme);
  }, [theme]);

  const value = useMemo(() => {
    const dark = theme === 'dark';
    return {
      theme,
      toggle: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
      // Colours for Recharts, which can't read CSS variables
      chart: {
        grid: dark ? '#2f2a52' : '#e7e5f4',
        tick: dark ? '#9b97bb' : '#6b6889',
        tooltipBg: dark ? '#1a1730' : '#ffffff',
        tooltipBorder: dark ? '#2f2a52' : '#e7e5f4',
        text: dark ? '#ecebf7' : '#1d1a33',
        primary: dark ? '#8b7cf6' : '#5b4bdb',
        amber: '#f59e42',
        coral: '#e5484d',
        blue: '#3b82f6',
        violet: '#d0559b',
        muted: dark ? '#3a3466' : '#d9d6ee',
      },
    };
  }, [theme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
