import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { ThemeMode } from '../types/tools';

interface ThemeToggleProps {
  theme: ThemeMode;
  onToggle: () => void;
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ theme, onToggle, className = '' }) => {
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      aria-pressed={isDark}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-900 text-slate-600 dark:text-slate-300 transition-colors duration-150 hover:border-blue-500/50 hover:text-blue-600 dark:hover:text-blue-400 active:scale-[0.97] ${className}`}
    >
      {isDark ? (
        <Sun className="h-4.5 w-4.5 transition-transform duration-150" aria-hidden="true" />
      ) : (
        <Moon className="h-4.5 w-4.5 transition-transform duration-150" aria-hidden="true" />
      )}
    </button>
  );
};
