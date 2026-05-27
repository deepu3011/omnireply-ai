import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useSaaS } from './SaaSContext';
import { Key, User, Bell, Check, ShieldCheck, Sparkles } from 'lucide-react';

export default function SettingsView() {
  const { userProfile, theme, toggleTheme } = useApp();
  const { autoReplyEnabled, setAutoReplyEnabled } = useSaaS();

  // Settings State parameters
  const [apiKey, setApiKey] = useState('');
  const [displayName, setDisplayName] = useState(userProfile?.displayName || 'Business Operator');
  const [notifyWhatsApp, setNotifyWhatsApp] = useState(true);
  const [notifyInstagram, setNotifyInstagram] = useState(true);
  const [savedKeyMsg, setSavedKeyMsg] = useState(false);

  useEffect(() => {
    // Read local API key from client local storage safely if exists
    const stored = localStorage.getItem('omni-reply-user-gemini-key') || '';
    setApiKey(stored);
  }, []);

  const handleSaveApiKey = () => {
    localStorage.setItem('omni-reply-user-gemini-key', apiKey);
    setSavedKeyMsg(true);
    setTimeout(() => setSavedKeyMsg(false), 2000);
  };

  const handleClearApiKey = () => {
    setApiKey('');
    localStorage.removeItem('omni-reply-user-gemini-key');
  };

  return (
    <div id="settings-view-root" className="space-y-6">
      
      {/* Intro section */}
      <div id="settings-header">
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">Workspace Settings</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Configure security modules, client-side developers API credentials, and operator statuses.
        </p>
      </div>

      {/* Grid divisions */}
      <div id="settings-grid" className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Column 1: API keys configuration */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-4">
          <div className="border-b border-slate-150 dark:border-slate-800/80 pb-3 flex items-center space-x-2">
            <Key className="h-4.5 w-4.5 text-cyan-500" />
            <h3 className="font-extrabold text-sm sm:text-base">Gemini API Key Customizer</h3>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed font-sans">
            By default, OmniReply AI connects through the workspace server. To bypass server allocations and query Gemini directly using your subscription parameters, supply your private Gemini API key below. This is stored 100% locally in your client sandboxed browser and never leaves your sandbox.
          </p>

          <div className="space-y-3 font-sans text-xs">
            <div>
              <label className="block font-bold text-slate-400 mb-1">Your Private Gemini API Key</label>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="AIzaSy..."
                  className="flex-1 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 focus:outline-none placeholder:text-[10px]"
                />
                
                {apiKey && (
                  <button
                    type="button"
                    onClick={handleClearApiKey}
                    className="px-3 border border-slate-200 dark:border-slate-800 hover:border-red-500 rounded-lg hover:text-red-500 font-bold"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleSaveApiKey}
              className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:opacity-95 text-white font-bold text-xs rounded-xl flex items-center space-x-1 shadow shadow-cyan-500/10 cursor-pointer"
            >
              {savedKeyMsg ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Key Stored Locally!</span>
                </>
              ) : (
                <span>Save Key Persistence</span>
              )}
            </button>
          </div>

          {/* Secure details board */}
          <div className="p-3.5 bg-cyan-500/5 text-[10px] text-slate-500 dark:text-slate-400 border border-cyan-500/10 rounded-xl flex items-start space-x-2">
            <ShieldCheck className="h-4.5 w-4.5 text-cyan-500 shrink-0" />
            <div className="space-y-0.5">
              <span className="font-bold text-slate-800 dark:text-slate-200">Local Isolation Active</span>
              <p className="leading-relaxed">All requests forwarded are dynamically authenticated with Zero-Trust protection. If you leave this empty, the backend automatically proxies with its pre-loaded key simulator so you don&apos;t hit service limits!</p>
            </div>
          </div>
        </div>

        {/* Column 2: Profile settings & Notification sliders */}
        <div className="space-y-6">
          
          {/* Profile details */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-4">
            <div className="border-b border-slate-150 dark:border-slate-800/80 pb-3 flex items-center space-x-2">
              <User className="h-4.5 w-4.5 text-cyan-500" />
              <h3 className="font-extrabold text-sm sm:text-base">Profile Setup</h3>
            </div>

            <div className="space-y-3 font-sans text-xs">
              <div>
                <label className="block font-bold text-slate-400 mb-1">Display Name</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-400 mb-1">Assigned Role Clearance</label>
                <p className="font-bold uppercase text-[11px] text-cyan-500 mt-1">
                  ⭐ {userProfile?.role || 'Owner'} clearance status
                </p>
              </div>
            </div>
          </div>

          {/* Theme toggles and Notifications preferences */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-4">
            <div className="border-b border-slate-150 dark:border-slate-800/80 pb-3 flex items-center space-x-2">
              <Bell className="h-4.5 w-4.5 text-cyan-500" />
              <h3 className="font-extrabold text-sm sm:text-base">Preferences</h3>
            </div>

            <div className="space-y-4 text-xs font-semibold">
              {/* Theme Toggle row */}
              <div className="flex items-center justify-between">
                <span>Core Theme preference</span>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
                </button>
              </div>

              {/* Auto Reply Toggle row */}
              <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800/50 pt-3">
                <div className="flex flex-col text-left">
                  <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                    Enable Auto AI Replies
                  </span>
                  <span className="text-[10px] text-slate-400 font-semibold max-w-[200px] mt-0.5">
                    Automatically trigger dynamic Gemini replies for incoming customer messages.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setAutoReplyEnabled(!autoReplyEnabled)}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    autoReplyEnabled ? 'bg-indigo-500' : 'bg-slate-200 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                      autoReplyEnabled ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Notification Sliders simulate */}
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800/50">
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2">Interactive Desktop Notifications</p>
                
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">WhatsApp live popups</span>
                  <input
                    type="checkbox"
                    checked={notifyWhatsApp}
                    onChange={(e) => setNotifyWhatsApp(e.target.checked)}
                    className="h-4 w-4 text-cyan-500 focus:ring-cyan-500 rounded border-slate-300 dark:border-slate-800 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Instagram Direct buzz alerts</span>
                  <input
                    type="checkbox"
                    checked={notifyInstagram}
                    onChange={(e) => setNotifyInstagram(e.target.checked)}
                    className="h-4 w-4 text-cyan-500 focus:ring-cyan-500 rounded border-slate-300 dark:border-slate-800 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
