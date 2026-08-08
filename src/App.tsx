import React, { useState, useEffect } from 'react';
import { Tab } from './types';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { AlertProvider } from './context/AlertContext';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { Emails } from './pages/Emails';
import { Jobs } from './pages/Jobs';
import { Settings } from './pages/Settings';
import { Candidates } from './pages/Candidates';
import { Interview } from './pages/Interview';
import { CandidateInterview } from './pages/CandidateInterview';
import { DeepgramTester } from './components/DeepgramTester';

function AppContent() {
  const [pathname, setPathname] = useState(window.location.pathname);
  
  useEffect(() => {
    const handleLocationChange = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  const initialTab = pathname.startsWith('/interview') ? 'interview' : 'emails';
  const [activeTab, setActiveTab] = useState<Tab>(initialTab as Tab);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [hasVisitedInterview, setHasVisitedInterview] = useState(initialTab === 'interview');
  const { isDarkMode } = useTheme();

  useEffect(() => {
    if (activeTab === 'interview' && !hasVisitedInterview) {
      setHasVisitedInterview(true);
    }
  }, [activeTab, hasVisitedInterview]);

  if (pathname.startsWith('/candidate-interview')) {
    return <CandidateInterview />;
  }

  return (
    <div className={`flex h-screen overflow-hidden selection:bg-indigo-500/30 ${isDarkMode ? 'bg-neutral-950 text-white' : 'bg-gray-50 text-gray-900'}`}>
      {/* Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 sm:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isSidebarCollapsed={isSidebarCollapsed} 
        setIsSidebarCollapsed={setIsSidebarCollapsed}
        isMobileMenuOpen={isMobileMenuOpen}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <Topbar activeTab={activeTab} setIsMobileMenuOpen={setIsMobileMenuOpen} />

        {/* Tab Content */}
        <main className={`flex-1 overflow-hidden p-4 sm:p-6 ${isDarkMode ? 'bg-neutral-950' : 'bg-gray-50'}`}>
          {activeTab === 'emails' && <Emails />}
          {activeTab === 'jobs' && <Jobs />}
          {activeTab === 'candidates' && <Candidates />}
          {activeTab === 'settings' && <Settings />}
          
          {hasVisitedInterview && (
            <div className={activeTab === 'interview' ? 'h-full overflow-hidden' : 'hidden'}>
              <Interview />
            </div>
          )}

          {activeTab !== 'emails' && activeTab !== 'jobs' && activeTab !== 'settings' && activeTab !== 'candidates' && activeTab !== 'interview' && (
            <div className={`h-full flex items-center justify-center ${isDarkMode ? 'text-neutral-600' : 'text-gray-400'}`}>
              Content for {activeTab} is blank for now
            </div>
          )}
        </main>
      </div>
      <DeepgramTester />
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AlertProvider>
        <AppContent />
      </AlertProvider>
    </ThemeProvider>
  );
}

export default App;

