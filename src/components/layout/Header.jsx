import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { Sun, Moon, ShieldCheck } from 'lucide-react';

export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const { currentUser } = useAuth();

  return (
    <header className="h-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-8 flex items-center justify-between sticky top-0 z-40 transition-colors">
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <span>Welcome Back, Admin</span>
          <ShieldCheck className="w-5 h-5 text-cyan-500 inline" />
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Manage your painting courses, students & revenues efficiently.
        </p>
      </div>

      <div className="flex items-center gap-4">
        {/* থিম পরিবর্তন করার বাটন */}
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-amber-400 hover:scale-105 transition-all shadow-sm border border-slate-200 dark:border-slate-700 cursor-pointer"
          title="Toggle Theme"
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* প্রোফাইল ব্যাজ */}
        <div className="flex items-center gap-3 pl-4 border-l border-slate-200 dark:border-slate-800">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold shadow-md">
            {currentUser?.email ? currentUser.email[0].toUpperCase() : 'A'}
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200 leading-tight">
              Shabab Muktadir
            </p>
            <p className="text-[11px] text-emerald-500 font-semibold uppercase tracking-wider mt-0.5">
              Super Admin
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}