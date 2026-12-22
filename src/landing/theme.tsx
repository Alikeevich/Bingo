import { useEffect, useState } from 'react';

export type Theme = 'dark' | 'light';
const KEY = 'muzbingo_theme'; // тот же ключ читает скрипт в index.html до первой отрисовки
const CHANGED = 'muzbingo-theme';

const current = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(current);
  // Логотипы в шапке и подвале следят за одной темой
  useEffect(() => {
    const sync = () => setTheme(current());
    window.addEventListener(CHANGED, sync);
    return () => window.removeEventListener(CHANGED, sync);
  }, []);
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#f8f5ee' : '#12110f');
  }, [theme]);
  const toggle = () => {
    const next: Theme = current() === 'light' ? 'dark' : 'light';
    if (next === 'light') document.documentElement.dataset.theme = 'light';
    else delete document.documentElement.dataset.theme;
    try { localStorage.setItem(KEY, next); } catch { /* приватный режим */ }
    window.dispatchEvent(new Event(CHANGED));
  };
  return { theme, toggle };
}

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const label = theme === 'light' ? 'Включить тёмную тему' : 'Включить светлую тему';
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="grid h-9 w-9 place-items-center rounded-[10px] border border-bar-text/[0.12] text-bar-text2 hover:bg-bar-raised hover:text-bar-text transition-colors duration-150"
    >
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {theme === 'light' ? (
          <path d="M15 10.6A6.3 6.3 0 0 1 7.4 3a6.3 6.3 0 1 0 7.6 7.6Z" />
        ) : (
          <>
            <circle cx="9" cy="9" r="3" />
            <path d="M9 1.8v1.4M9 14.8v1.4M1.8 9h1.4M14.8 9h1.4M3.9 3.9l1 1M13.1 13.1l1 1M3.9 14.1l1-1M13.1 4.9l1-1" />
          </>
        )}
      </svg>
    </button>
  );
}
