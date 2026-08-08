import React from 'react';
import { LayoutDashboard, Mail, Briefcase, Users, PhoneCall, Settings, UserCheck } from 'lucide-react';
import { Tab } from '../types';
import { useTheme } from '../context/ThemeContext';

interface SidebarProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  isSidebarCollapsed: boolean;
  setIsSidebarCollapsed: (collapsed: boolean) => void;
  isMobileMenuOpen: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isSidebarCollapsed,
  setIsSidebarCollapsed,
  isMobileMenuOpen,
}) => {
  const { isDarkMode } = useTheme();

  const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'emails', label: 'Emails', icon: <Mail className="w-5 h-5" /> },
    { id: 'jobs', label: 'Jobs', icon: <Briefcase className="w-5 h-5" /> },
    { id: 'recruiters', label: 'Recruiters', icon: <UserCheck className="w-5 h-5" /> },
    { id: 'candidates', label: 'Candidates', icon: <Users className="w-5 h-5" /> },
    { id: 'interview', label: 'Interview', icon: <PhoneCall className="w-5 h-5" /> },
  ];

  return (
    <div className={`fixed sm:relative z-50 h-full ${isSidebarCollapsed ? 'w-20' : 'w-64'} shrink-0 flex flex-col transition-all duration-300 ${isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-gray-200'} border-r ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full sm:translate-x-0'}`}>
      <div className={`h-16 flex items-center border-b ${isDarkMode ? 'border-neutral-800' : 'border-gray-200'} ${isSidebarCollapsed ? 'justify-center px-0' : 'justify-between px-6'}`}>
        {!isSidebarCollapsed && (
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 mr-3 shrink-0">
              <span className="text-white font-bold text-lg">R</span>
            </div>
            <span className="font-bold text-lg tracking-tight">RecruitAI</span>
          </div>
        )}
        <button onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className={`p-1.5 rounded-lg transition-colors ${isDarkMode ? 'text-neutral-400 hover:text-white hover:bg-neutral-800' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'} ${isSidebarCollapsed ? '' : '-mr-2'}`}>
          <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none"><path d="M4 6h16M4 12h16M4 18h7"></path></svg>
        </button>
      </div>
      
      <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center py-2.5 rounded-xl transition-all duration-200 cursor-pointer ${
              isSidebarCollapsed ? 'justify-center px-0' : 'px-3'
            } ${
              activeTab === item.id
                ? isDarkMode ? 'bg-indigo-600/10 text-indigo-400 font-semibold' : 'bg-indigo-50 text-indigo-700 font-semibold'
                : isDarkMode ? 'text-neutral-400 hover:bg-neutral-800/50 hover:text-neutral-200' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
            }`}
            title={isSidebarCollapsed ? item.label : undefined}
          >
            <div className={`${isSidebarCollapsed ? '' : 'mr-3'} ${activeTab === item.id ? (isDarkMode ? 'text-indigo-400' : 'text-indigo-600') : (isDarkMode ? 'text-neutral-500' : 'text-gray-400')}`}>
              {item.icon}
            </div>
            {!isSidebarCollapsed && <span className="text-sm truncate">{item.label}</span>}
          </button>
        ))}
      </nav>

      <div className={`p-3 border-t ${isDarkMode ? 'border-neutral-800' : 'border-gray-200'}`}>
        <button
          onClick={() => setActiveTab('settings')}
          className={`w-full flex items-center py-2.5 rounded-xl transition-all duration-200 cursor-pointer ${
            isSidebarCollapsed ? 'justify-center px-0' : 'px-3'
          } ${
            activeTab === 'settings'
              ? isDarkMode ? 'bg-indigo-600/10 text-indigo-400 font-semibold' : 'bg-indigo-50 text-indigo-700 font-semibold'
              : isDarkMode ? 'text-neutral-400 hover:bg-neutral-800/50 hover:text-neutral-200' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
          }`}
          title={isSidebarCollapsed ? 'Settings' : undefined}
        >
          <div className={`${isSidebarCollapsed ? '' : 'mr-3'} ${activeTab === 'settings' ? (isDarkMode ? 'text-indigo-400' : 'text-indigo-600') : (isDarkMode ? 'text-neutral-500' : 'text-gray-400')}`}>
            <Settings className="w-5 h-5" />
          </div>
          {!isSidebarCollapsed && <span className="text-sm truncate font-medium">Settings</span>}
        </button>
      </div>
    </div>
  );
};
