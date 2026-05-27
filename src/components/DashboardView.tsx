import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  Users, 
  MessageSquare, 
  Zap, 
  CheckCircle, 
  TrendingUp, 
  Bell, 
  Clock, 
  AlertCircle 
} from 'lucide-react';

export default function DashboardView() {
  const { leads, conversations, automationRules, notifications } = useApp();

  // Computational states for analytics summary
  const totalLeadsCount = leads.length;
  const activeChatsCount = conversations.filter(c => c.status !== 'resolved').length;
  const resolvedChatsCount = conversations.filter(c => c.status === 'resolved').length;
  
  // Simulated stats
  const aiRepliesCount = 142; 
  const conversionRate = totalLeadsCount > 0 ? Math.round((leads.filter(l => l.status === 'Converted').length / totalLeadsCount) * 100) : 33;

  const cardsData = [
    { id: 'c_leads', label: 'Total Leads', val: totalLeadsCount, diff: '+12% this week', icon: Users, color: 'bg-blue-500/10 text-blue-500' },
    { id: 'c_active', label: 'Active Conversations', val: activeChatsCount, diff: '8 awaiting action', icon: MessageSquare, color: 'bg-orange-500/10 text-orange-500' },
    { id: 'c_ai', label: 'AI Replies Sent', val: aiRepliesCount, diff: '97.2% accuracy score', icon: Zap, color: 'bg-cyan-500/10 text-cyan-500' },
    { id: 'c_resolved', label: 'Resolved Queries', val: resolvedChatsCount, diff: '+5 resolved today', icon: CheckCircle, color: 'bg-emerald-500/10 text-emerald-500' },
    { id: 'c_conversion', label: 'Conversion Rate', val: `${conversionRate}%`, diff: 'Industry avg: 15%', icon: TrendingUp, color: 'bg-purple-500/10 text-purple-500' }
  ];

  return (
    <div id="dashboard-view-root" className="space-y-6">
      
      {/* Intro section */}
      <div id="dashboard-header" className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">Executive Dashboard</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Real-time insights across WhatsApp, Instagram, FB Messenger and your Web integrations.
          </p>
        </div>
        <div className="flex items-center space-x-2 text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Automation Engine: Live</span>
        </div>
      </div>

      {/* Grid Analytics Metrics Cards */}
      <div id="analytics-grid" className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {cardsData.map((card) => {
          const Icon = card.icon;
          return (
            <div 
              key={card.id} 
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-sm transition-transform hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] sm:text-xs font-bold text-slate-500 dark:text-slate-400 max-w-[80%] uppercase tracking-wider">{card.label}</span>
                <div className={`p-1.5 rounded-lg ${card.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="text-xl sm:text-2xl font-black">{card.val}</p>
              <p className="text-[9px] sm:text-[10px] text-slate-400 dark:text-slate-500 font-semibold mt-1">{card.diff}</p>
            </div>
          );
        })}
      </div>

      {/* Custom Vector Line Graphs Grid */}
      <div id="graphs-grid" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Analytics Graph */}
        <div id="chat-volume-card" className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-sm flex flex-col justify-between">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3 mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-xs sm:text-sm">Incoming Conversations Volume</h3>
              <p className="text-[10px] text-slate-400 dark:text-slate-500">Weekly traffic count mapped against auto-replies generated.</p>
            </div>
            <div className="flex items-center space-x-3 text-[10px] font-bold text-slate-500">
              <span className="flex items-center space-x-1">
                <span className="h-2 w-2 rounded-full bg-cyan-500" />
                <span>AI Replies</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="h-2 w-2 rounded-full bg-slate-300 dark:bg-slate-700" />
                <span>Total Chats</span>
              </span>
            </div>
          </div>

          {/* SVG Vector chart */}
          <div className="h-48 w-full relative">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 500 200" preserveAspectRatio="none">
              
              {/* Horizontal Grid lines */}
              <line x1="0" y1="50" x2="500" y2="50" stroke="currentColor" className="text-slate-100 dark:text-slate-800/50" strokeWidth="1" strokeDasharray="4" />
              <line x1="0" y1="100" x2="500" y2="100" stroke="currentColor" className="text-slate-100 dark:text-slate-800/50" strokeWidth="1" strokeDasharray="4" />
              <line x1="0" y1="150" x2="500" y2="150" stroke="currentColor" className="text-slate-100 dark:text-slate-800/50" strokeWidth="1" strokeDasharray="4" />
              
              {/* Line 1 - Total Hits */}
              <path 
                d="M 10 180 C 80 150, 120 120, 180 130 C 240 140, 280 60, 350 70 C 420 80, 450 40, 490 30" 
                fill="none" 
                stroke="currentColor" 
                className="text-slate-300 dark:text-slate-700" 
                strokeWidth="2.5" 
              />
              
              {/* Line 2 - AI Replies (Cyan) */}
              <path 
                d="M 10 190 C 80 170, 120 145, 180 140 C 240 135, 280 90, 350 95 C 420 100, 450 60, 490 50" 
                fill="none" 
                stroke="url(#cyan-gradient)" 
                strokeWidth="4" 
                strokeLinecap="round"
              />

              {/* Tooltip interactive circles */}
              <circle cx="350" cy="95" r="5" className="fill-cyan-500 shadow" />
              <circle cx="490" cy="50" r="5" className="fill-indigo-500 shadow" />

              {/* Gradient defs */}
              <defs>
                <linearGradient id="cyan-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#06b6d4" />
                  <stop offset="100%" stopColor="#6366f1" />
                </linearGradient>
              </defs>
            </svg>

            {/* Float values markers */}
            <div className="absolute top-2 right-4 bg-slate-950 text-[9px] font-sans text-cyan-400 font-bold px-2 py-0.5 rounded shadow">
              Peak: 48 chats/hr
            </div>
          </div>

          {/* X Axis days labels */}
          <div className="flex justify-between text-[9px] font-bold text-slate-400 dark:text-slate-500 mt-2 px-1">
            <span>May 18</span>
            <span>May 19</span>
            <span>May 20</span>
            <span>May 21</span>
            <span>May 22</span>
            <span>May 23</span>
            <span>Today (May 24)</span>
          </div>
        </div>

        {/* Channels activity share */}
        <div id="channels-share-card" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-sm flex flex-col justify-between">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3 mb-2">
            <h3 className="font-bold text-xs sm:text-sm">Interactions Share</h3>
            <p className="text-[10px] text-slate-400 dark:text-slate-500">Breakdown of support threads across channels.</p>
          </div>

          <div className="space-y-3 font-sans mt-2">
            {[
              { id: 'sh_wa', name: 'WhatsApp Business', pct: 45, val: '58 active', col: 'bg-emerald-500' },
              { id: 'sh_ig', name: 'Instagram Direct', pct: 28, val: '36 active', col: 'bg-pink-500' },
              { id: 'sh_fb', name: 'Facebook Messenger', pct: 15, val: '19 active', col: 'bg-blue-600' },
              { id: 'sh_wb', name: 'Website Core Widget', pct: 12, val: '15 active', col: 'bg-cyan-500' }
            ].map((ch) => (
              <div key={ch.id} className="space-y-1">
                <div className="flex justify-between text-[10px] font-bold">
                  <span>{ch.name}</span>
                  <span className="text-slate-400">{ch.val} ({ch.pct}%)</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div className={`h-full rounded-full ${ch.col}`} style={{ width: `${ch.pct}%` }} />
                </div>
              </div>
            ))}
          </div>

          <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-relaxed mt-4 pt-2 border-t border-slate-100 dark:border-slate-800/50">
            💡 <strong>WhatsApp Business</strong> continues to yield the highest response density with over 45% total customer queries.
          </p>
        </div>
      </div>

      {/* Bottom notifications and rules details list */}
      <div id="dashboard-feed-grid" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Notifications and System Alerts list */}
        <div id="bell-alerts-feed" className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3 mb-4 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Bell className="h-4 w-4 text-cyan-500" />
              <h3 className="font-bold text-xs sm:text-sm">Engine Alerts log</h3>
            </div>
            <span className="text-[9px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">Real-time</span>
          </div>

          <div className="space-y-3">
            {notifications.slice(0, 4).map((notif) => (
              <div 
                key={notif.id} 
                className={`p-3 rounded-lg border text-xs flex gap-3 transition-colors ${
                  notif.read ? 'bg-slate-50/50 dark:bg-slate-950/20 border-slate-100 dark:border-slate-900' : 'bg-cyan-500/5 border-cyan-500/10'
                }`}
              >
                <div className="h-2 w-2 rounded-full bg-cyan-500 mt-1.5 shrink-0" />
                <div className="space-y-0.5">
                  <div className="flex items-center space-x-2">
                    <p className="font-bold text-[11px] sm:text-xs">{notif.title}</p>
                    <span className="text-[9px] text-slate-400 dark:text-slate-500 flex items-center">
                      <Clock className="h-2.5 w-2.5 mr-0.5" />
                      {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 text-[10px] sm:text-[11px] leading-snug">{notif.content}</p>
                </div>
              </div>
            ))}
            
            {notifications.length === 0 && (
              <div className="text-center py-8 text-slate-400 text-xs">
                No active notifications triggered in this session.
              </div>
            )}
          </div>
        </div>

        {/* Live Active Rules block */}
        <div id="live-rules-details" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3 mb-4 flex items-center justify-between">
            <h3 className="font-bold text-xs sm:text-sm">Active Automation Triggers</h3>
            <span className="text-[9px] text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded font-extrabold uppercase">Shield Active</span>
          </div>

          <div className="space-y-2 font-sans">
            {automationRules.map((rule) => (
              <div key={rule.id} className="p-2.5 rounded-lg border border-slate-100 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-950/30 text-xs flex justify-between items-center">
                <div className="space-y-0.5">
                  <p className="font-bold text-[11px]">Keyword: &quot;{rule.triggerKeyword}&quot;</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate max-w-[150px]">
                    Action: {rule.actionType === 'response' ? 'AI Reply' : rule.actionType === 'tag' ? `Apply tag: ${rule.actionValue}` : `Assign to ${rule.actionValue}`}
                  </p>
                </div>
                <span className={`h-2.5 w-2.5 rounded-full ${rule.active ? 'bg-emerald-500 shadow-md shadow-emerald-500/20' : 'bg-slate-300 dark:bg-slate-700'}`} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
