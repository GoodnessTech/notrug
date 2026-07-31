import { ShieldCheck, Sun, Moon, ArrowRight, LogIn, LogOut } from 'lucide-react';
import { useTheme } from '@/lib/theme';
import { useRouter } from '@/lib/router';
import { useAuth } from '@/lib/auth';
import { useEffect, useState } from 'react';

export default function Header() {
  const { theme, toggle } = useTheme();
  const { route, navigate } = useRouter();
  const { user, openAuth, signOut } = useAuth();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const navLink = (name: 'home' | 'simulator', label: string) => (
    <button
      onClick={() => navigate(name)}
      className={`font-mono uppercase tracking-[0.2em] text-[11px] transition-colors ${
        route.name === name
          ? 'text-[#9945FF]'
          : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
      }`}
    >
      {label}
    </button>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 dark:border-[#2A2A2F] bg-[#F9FAFB]/80 dark:bg-[#0F0F11]/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <button onClick={() => navigate('home')} className="flex items-center gap-2 group">
          <span
            className="text-2xl font-bold tracking-tight bg-clip-text text-transparent"
            style={{ backgroundImage: 'linear-gradient(90deg, #9945FF, #14F195)' }}
          >
            notrug
          </span>
          <ShieldCheck className="w-4 h-4 text-[#14F195]" />
        </button>

        <nav className="hidden md:flex items-center gap-8">
          {navLink('home', 'Scan Hub')}
          {navLink('simulator', 'Simulator')}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <button
              onClick={signOut}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-md font-mono uppercase tracking-[0.15em] text-[11px] text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-[#2A2A2F] hover:border-[#9945FF] hover:text-[#9945FF] hover:scale-95 active:scale-90 transition-all"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          ) : (
            <button
              onClick={openAuth}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-md font-mono uppercase tracking-[0.15em] text-[11px] text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-[#2A2A2F] hover:border-[#9945FF] hover:text-[#9945FF] hover:scale-95 active:scale-90 transition-all"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign In</span>
            </button>
          )}
          <button
            onClick={toggle}
            aria-label="Toggle theme"
            className="w-9 h-9 grid place-items-center rounded-md border border-gray-200 dark:border-[#2A2A2F] text-gray-600 dark:text-gray-300 hover:border-[#9945FF] hover:text-[#9945FF] transition-colors"
          >
            {mounted && theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
          <button
            onClick={() => navigate('home')}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-md font-mono uppercase tracking-[0.15em] text-[11px] text-white bg-black dark:bg-[#9945FF] hover:bg-[#9945FF] dark:hover:bg-[#7c3aed] hover:scale-95 active:scale-90 transition-all"
          >
            Launch App
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
