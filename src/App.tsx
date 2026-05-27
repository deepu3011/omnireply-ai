import { useState } from 'react';
import { useSaaS } from './components/SaaSContext';
import LandingPage from './components/LandingPage';
import AuthPage from './components/AuthPage';
import InboxSection from './components/InboxSection';
import DashboardCRM from './components/DashboardCRM';

import { 
  LayoutDashboard, 
  MessageSquare, 
  Users, 
  Zap, 
  UserCheck, 
  Settings, 
  LogOut, 
  Bell, 
  Menu, 
  X, 
  Sparkles,
  Bot,
  LogIn
} from 'lucide-react';

export default function App() {
  const { 
    fUser, 
    userProfile, 
    authLoading, 
    logOut, 
    notifications, 
    uiTheme,
    markNotificationsRead
  } = useSaaS();

  // Navigation states
  const [currentView, setCurrentView] = useState<'landing' | 'auth' | 'app'>('landing');
  const [appSection, setAppSection] = useState<'dashboard' | 'inbox' | 'crm' | 'automation' | 'team' | 'settings'>('dashboard');
  
  // Local Guest Session trackers for instant hackathon walkthroughs
  const [isGuest, setIsGuest] = useState(false);

  // Layout presentation drawers
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotificationMenu, setShowNotificationMenu] = useState(false);

  // Authenticated state determination
  const isAuthenticated = !!fUser || isGuest;

  // Render Loading spinner
  if (authLoading) {
    return (
      <div className="bg-slate-950 min-h-screen flex flex-col items-center justify-center font-sans">
        <Bot className="h-10 w-10 text-indigo-400 animate-bounce mb-3" />
        <span className="text-slate-400 text-xs font-semibold tracking-wider">Acquiring workspace context...</span>
      </div>
    );
  }

  // View routing triggers
  if (currentView === 'landing' && !isAuthenticated) {
    return (
      <LandingPage 
        onGetStarted={() => setCurrentView('auth')}
        onEnterDashboard={() => {
          setIsGuest(true);
          setCurrentView('app');
        }}
        isLoggedIn={false}
      />
    );
  }

  if (currentView === 'landing' && isAuthenticated) {
    return (
      <LandingPage 
        onGetStarted={() => setCurrentView('app')}
        onEnterDashboard={() => setCurrentView('app')}
        isLoggedIn={true}
      />
    );
  }

  if (currentView === 'auth') {
    return (
      <AuthPage 
        onSuccess={() => {
          setIsGuest(false); // Logged in with Firebase, purge guest mode flag
          setCurrentView('app');
        }}
        onBackToHome={() => setCurrentView('landing')}
      />
    );
  }

  // Sidebar configurations
  const menuItems = [
    { id: 'dashboard', label: 'Command Console', icon: LayoutDashboard },
    { id: 'inbox', label: 'Unified Inbox', icon: MessageSquare },
    { id: 'crm', label: 'Leads CRM', icon: Users },
    { id: 'automation', label: 'Action Triggers', icon: Zap },
    { id: 'team', label: 'Operator Roster', icon: UserCheck },
    { id: 'settings', label: 'Settings', icon: Settings }
  ] as const;

  const currentDisplayName = fUser ? (userProfile?.displayName || fUser.email?.split('@')[0] || 'Member') : 'Guest Auditor';
  const currentCompany = fUser ? (userProfile?.companyName || 'My Business') : 'SaaS Sandbox Corp';

  return (
    <div className={`min-h-screen text-slate-100 font-sans cursor-default transition duration-350 select-none ${uiTheme === 'light' ? 'bg-slate-50 text-slate-900' : 'bg-slate-950 text-slate-100'}`}>
      
      {/* 1. COMPACT DASHBOARD TOPPER HEADER BAR */}
      <header className="sticky top-0 z-40 bg-slate-950 border-b border-slate-900 h-16 flex items-center justify-between px-6">
        <div className="flex items-center space-x-3 text-left">
          {/* Mobile drawer toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1 px-2 hover:bg-slate-900 text-slate-400 hover:text-white md:hidden border border-slate-900 bg-slate-950 rounded-xl cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div 
            onClick={() => setCurrentView('landing')}
            className="flex items-center space-x-2.5 cursor-pointer hover:opacity-90 active:scale-95 transition"
          >
            <div className="p-1.5 bg-indigo-500 rounded-lg shadow-md shadow-indigo-500/10">
              <Bot className="h-4.5 w-4.5 text-white" />
            </div>
            <span className="font-extrabold tracking-tight text-white hidden sm:inline-block">
              OmniReply <span className="text-indigo-400 font-semibold text-xs py-0.5 px-1.5 bg-indigo-500/10 rounded-md border border-indigo-500/20 ml-1">AI</span>
            </span>
          </div>
        </div>

        {/* Action controls wrapper RHS */}
        <div className="flex items-center space-x-4 relative text-left">
          
          {/* Dashboard Notifications triggers */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotificationMenu(!showNotificationMenu);
                if (!showNotificationMenu) {
                  markNotificationsRead();
                }
              }}
              className="p-2 border border-slate-900 hover:border-slate-800 rounded-xl bg-slate-950 text-slate-400 hover:text-white transition relative cursor-pointer outline-none block"
            >
              <Bell className="h-4 w-4" />
              {notifications.some(n => !n.isRead) && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-indigo-500 animate-ping" />
              )}
            </button>

            {showNotificationMenu && (
              <div className="absolute right-0 mt-3.5 w-80 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 p-4 space-y-3 font-sans text-xs animate-scale-up">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2.5">
                  <span className="font-extrabold text-[10px] uppercase tracking-widest text-slate-400 flex items-center">
                    <Sparkles className="h-3.5 w-3.5 text-indigo-400 mr-2 animate-pulse" /> Notifications Feed
                  </span>
                  <button onClick={() => setShowNotificationMenu(false)} className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold">
                    Close
                  </button>
                </div>
                
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {notifications.slice(0, 3).map((n) => (
                    <div key={n.id} className="p-2.5 bg-slate-950/60 rounded-xl border border-slate-900 space-y-1">
                      <p className="font-bold text-[11px] text-slate-200">{n.title}</p>
                      <p className="text-slate-400 text-[10px] leading-relaxed">{n.body}</p>
                    </div>
                  ))}

                  {notifications.length === 0 && (
                    <p className="text-center text-slate-500 py-4 italic text-[10px]">No notification alerts triggered.</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Connected User Badge detail */}
          <div className="flex items-center space-x-3 border-l border-slate-900 pl-4">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center font-bold text-white text-xs shadow-md">
              {currentDisplayName.charAt(0)}
            </div>
            <div className="hidden lg:block text-left">
              <div className="text-xs font-bold text-white leading-tight truncate max-w-[124px]">
                {currentDisplayName}
              </div>
              <div className="text-[10px] text-indigo-400 font-medium leading-none block mt-0.5 max-w-[124px] truncate">
                {currentCompany}
              </div>
            </div>
          </div>

        </div>
      </header>

      {/* 2. CORE LAYOUT FRAME */}
      <div className="flex bg-slate-950" style={{ minHeight: 'calc(100vh - 4rem)' }}>
        
        {/* DESKTOP SIDEBAR PANEL */}
        <aside className="w-64 border-r border-slate-900 bg-slate-950 hidden md:flex flex-col justify-between p-4 flex-shrink-0">
          <div className="space-y-6 text-left">
            <div className="space-y-1">
              <span className="text-[9px] uppercase tracking-widest font-bold text-slate-500 pl-3.5 mb-3.5 block">SaaS Management</span>
              <nav className="space-y-1">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = appSection === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setAppSection(item.id)}
                      className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer text-left ${
                        isActive
                          ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/10'
                          : 'text-slate-400 hover:bg-slate-900/60 hover:text-white'
                      }`}
                    >
                      <Icon className="h-4.5 w-4.5 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Exit / Log out trigger configurations */}
          <div className="space-y-3 pt-4 border-t border-slate-900 text-left">
            {isGuest ? (
              <button
                onClick={() => {
                  setIsGuest(false);
                  setCurrentView('landing');
                }}
                className="w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-400 hover:bg-slate-900/60 transition cursor-pointer hover:text-rose-300"
              >
                <LogIn className="h-4.5 w-4.5" />
                <span>Exit simulated demo</span>
              </button>
            ) : (
              <button
                onClick={async () => {
                  await logOut();
                  setCurrentView('landing');
                }}
                className="w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-400 hover:bg-slate-900/60 transition cursor-pointer hover:text-rose-300 animate-fade-in"
              >
                <LogOut className="h-4.5 w-4.5" />
                <span>Log out SaaS Console</span>
              </button>
            )}
          </div>
        </aside>

        {/* MOBILE NAVIGATION DRAWER OVERLAY */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden bg-slate-950/60 backdrop-blur-xs">
            <div className="w-60 bg-slate-900 border-r border-slate-800 p-5 flex flex-col justify-between text-left">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="h-6 w-6 rounded bg-indigo-500 flex items-center justify-center text-white font-black text-xs">O</div>
                    <span className="font-bold text-xs tracking-tight text-white">OmniReply AI</span>
                  </div>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1 rounded text-slate-400 hover:text-white border border-slate-800 bg-slate-950 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <nav className="space-y-1">
                  {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = appSection === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setAppSection(item.id);
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                          isActive
                            ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/10'
                            : 'text-slate-400 hover:bg-slate-800'
                        }`}
                      >
                        <Icon className="h-4.5 w-4.5" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Mobile logout panel buttons */}
              {isGuest ? (
                <button
                  onClick={() => {
                    setIsGuest(false);
                    setMobileMenuOpen(false);
                    setCurrentView('landing');
                  }}
                  className="w-full flex items-center space-x-3 py-2.5 text-xs font-bold text-rose-400 hover:opacity-90"
                >
                  <LogIn className="h-4.5 w-4.5" />
                  <span>Exit simulated demo</span>
                </button>
              ) : (
                <button
                  onClick={async () => {
                    await logOut();
                    setMobileMenuOpen(false);
                    setCurrentView('landing');
                  }}
                  className="w-full flex items-center space-x-3 py-2.5 text-xs font-bold text-rose-400 hover:opacity-90"
                >
                  <LogOut className="h-4.5 w-4.5" />
                  <span>Log out workspace</span>
                </button>
              )}
            </div>
            <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
          </div>
        )}

        {/* 3. CORE ROUTING DISPATCH WORKSPACE PANE */}
        <main className="flex-1 overflow-hidden">
          {appSection === 'inbox' ? (
            <InboxSection />
          ) : (
            <DashboardCRM currentTab={appSection as any} setCurrentTab={setAppSection} />
          )}
        </main>

      </div>
    </div>
  );
}
