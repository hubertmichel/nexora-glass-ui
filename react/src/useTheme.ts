import { useEffect, useState } from 'react';
import type { Theme } from './model';
const key = 'nexora-theme';
function initialTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  try { const saved = localStorage.getItem(key); if (saved === 'night' || saved === 'light') return saved; } catch {}
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'light';
}
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(initialTheme);
  useEffect(() => {
    document.body.classList.toggle('night', theme === 'night');
    try { localStorage.setItem(key, theme); } catch {}
    return () => { document.body.classList.remove('night'); };
  }, [theme]);
  return { theme, setTheme, toggleTheme: () => setTheme(t => t === 'night' ? 'light' : 'night') };
}
