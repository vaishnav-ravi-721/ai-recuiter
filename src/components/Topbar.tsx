import React from 'react';
import { Search } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { Tab } from '../types';

interface TopbarProps {
  activeTab: Tab;
  setIsMobileMenuOpen: (open: boolean) => void;
}

export const Topbar: React.FC<TopbarProps> = ({ activeTab, setIsMobileMenuOpen }) => {
  const { isDarkMode } = useTheme();

  return (
    <header className={`h-16 flex items-center justify-between px-4 sm:px-6 shrink-0 border-b ${isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-gray-200'}`}>
      <div className="flex items-center gap-3">
        <button onClick={() => setIsMobileMenuOpen(true)} className={`sm:hidden p-2 -ml-2 rounded-lg ${isDarkMode ? 'text-neutral-400 hover:bg-neutral-800' : 'text-gray-500 hover:bg-gray-100'}`}>
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none"><path d="M4 6h16M4 12h16M4 18h16"></path></svg>
        </button>
        <div className={`text-sm font-medium capitalize ${isDarkMode ? 'text-neutral-300' : 'text-gray-700'}`}>
          {activeTab}
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="relative hidden sm:block">
          <Search className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${isDarkMode ? 'text-neutral-500' : 'text-gray-400'}`} />
          <input 
            type="text" 
            placeholder="Search..." 
            className={`pl-9 pr-4 py-2 text-sm rounded-lg border focus:outline-none focus:ring-1 transition-shadow w-64 ${
              isDarkMode 
                ? 'bg-neutral-950 border-neutral-800 text-white placeholder-neutral-500 focus:border-indigo-500 focus:ring-indigo-500' 
                : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:ring-indigo-500'
            }`}
          />
        </div>
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shadow-sm cursor-pointer">
          AR
        </div>
      </div>
    </header>
  );
};
