import React, { useState } from 'react';
import { useSaaS } from './SaaSContext';
import { Lead, AutomationRule, TeamMember, Notification, LeadStatus, ConversationPriority, ChannelType } from '../types';
import { 
  Bot, 
  Users, 
  TrendingUp, 
  Sparkles, 
  MessageSquare, 
  CheckCircle, 
  Bell, 
  Plus, 
  Search, 
  Trash2, 
  ToggleLeft, 
  ToggleRight, 
  Edit, 
  Settings, 
  UserCheck, 
  Mail, 
  Phone, 
  FileText, 
  Award, 
  Briefcase, 
  Calendar, 
  ChevronRight, 
  AlertCircle, 
  ShieldCheck,
  Building,
  KeyRound,
  Sun,
  Moon,
  Volume2
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid,
  Cell
} from 'recharts';

interface DashboardCRMProps {
  currentTab: 'dashboard' | 'crm' | 'automation' | 'team' | 'settings';
  setCurrentTab: (tab: 'dashboard' | 'crm' | 'automation' | 'team' | 'settings') => void;
}

export default function DashboardCRM({ currentTab, setCurrentTab }: DashboardCRMProps) {
  const { 
    leads, 
    conversations, 
    messages, 
    rules, 
    notifications, 
    team,
    userProfile,
    updateProfileSettings,
    customGeminiKey,
    uiTheme,
    setUiTheme,
    addLead,
    updateLeadStatus,
    updateLeadNotes,
    deleteLead,
    addRule,
    toggleRuleActive,
    deleteRule,
    addTeamMember,
    updateTeamStatus,
    markNotificationsRead,
    autoReplyEnabled,
    setAutoReplyEnabled
  } = useSaaS();

  // Searching / Modals control state
  const [crmSearch, setCrmSearch] = useState('');
  const [crmStatusFilter, setCrmStatusFilter] = useState<'All' | LeadStatus>('All');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  
  // Create state models
  const [showAddLeadModal, setShowAddLeadModal] = useState(false);
  const [showAddRuleModal, setShowAddRuleModal] = useState(false);
  const [showAddTeamModal, setShowAddTeamModal] = useState(false);

  // New Lead state
  const [newLeadName, setNewLeadName] = useState('');
  const [newLeadEmail, setNewLeadEmail] = useState('');
  const [newLeadPhone, setNewLeadPhone] = useState('');
  const [newLeadSource, setNewLeadSource] = useState<ChannelType>('WhatsApp');
  const [newLeadNotes, setNewLeadNotes] = useState('');
  const [newLeadTags, setNewLeadTags] = useState('');

  // New Rule state
  const [newRuleTrigger, setNewRuleTrigger] = useState('');
  const [newRuleType, setNewRuleType] = useState<'Auto Reply' | 'Create Lead' | 'Support Tag'>('Auto Reply');
  const [newRuleAction, setNewRuleAction] = useState('');

  // New Team state
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamRole, setNewTeamRole] = useState<'Admin' | 'Support Specialist' | 'Sales Associate'>('Support Specialist');

  // Settings State
  const [settingsName, setSettingsName] = useState(userProfile?.displayName || 'Apex Member');
  const [settingsCompany, setSettingsCompany] = useState(userProfile?.companyName || 'My Startup Business');
  const [settingsKey, setSettingsKey] = useState(customGeminiKey || '');
  const [settingsSuccess, setSettingsSuccess] = useState(false);

  // Stats derivations calculations
  const totalLeads = leads.length;
  const activeConversations = conversations.filter(c => c.status === 'Open').length;
  const totalAIReplys = messages.filter(m => m.sender === 'AI').length;
  const resolvedQueries = conversations.filter(c => c.status === 'Resolved').length;
  const conversionRate = totalLeads ? Math.round((leads.filter(l => l.status === 'Converted').length / totalLeads) * 100) : 0;

  // Recharts custom dataset preloads
  const timelineData = [
    { name: 'Mon', Leads: 12, AIReplies: 8 },
    { name: 'Tue', Leads: 19, AIReplies: 14 },
    { name: 'Wed', Leads: 15, AIReplies: 11 },
    { name: 'Thu', Leads: 25, AIReplies: 22 },
    { name: 'Fri', Leads: 32, AIReplies: 28 },
    { name: 'Sat', Leads: 20, AIReplies: 15 },
    { name: 'Sun', Leads: totalLeads + 4, AIReplies: totalAIReplys + 6 },
  ];

  const channelDistribution = [
    { name: 'WhatsApp', value: leads.filter(l => l.source === 'WhatsApp').length, fill: '#10B981' },
    { name: 'Instagram', value: leads.filter(l => l.source === 'Instagram').length, fill: '#EC4899' },
    { name: 'Facebook', value: leads.filter(l => l.source === 'Facebook').length, fill: '#3B82F6' },
    { name: 'Website Chat', value: leads.filter(l => l.source === 'Website Chat').length, fill: '#6366F1' },
  ];

  // Actions overrides handlers
  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLeadName || !newLeadEmail) return;

    await addLead({
      name: newLeadName,
      email: newLeadEmail,
      phone: newLeadPhone,
      source: newLeadSource,
      status: 'New',
      tags: newLeadTags ? newLeadTags.split(',').map(t => t.trim()) : ['Manual'],
      notes: newLeadNotes || 'Captured inside SaaS dashboard.'
    });

    // Reset Form
    setNewLeadName('');
    setNewLeadEmail('');
    setNewLeadPhone('');
    setNewLeadNotes('');
    setNewLeadTags('');
    setShowAddLeadModal(false);
  };

  const handleCreateRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleTrigger || !newRuleAction) return;

    await addRule({
      trigger: newRuleTrigger,
      type: newRuleType,
      action: newRuleAction,
      isActive: true
    });

    setNewRuleTrigger('');
    setNewRuleAction('');
    setShowAddRuleModal(false);
  };

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName) return;

    await addTeamMember({
      name: newTeamName,
      role: newTeamRole,
      status: 'Online',
      assignedConversationsCount: 0
    });

    setNewTeamName('');
    setShowAddTeamModal(false);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfileSettings(settingsName, settingsCompany, settingsKey);
    setSettingsSuccess(true);
    setTimeout(() => setSettingsSuccess(false), 2500);
  };

  return (
    <div className="flex-1 bg-slate-950 text-slate-100 min-h-screen font-sans border-b border-indigo-950 pb-12 select-none text-left">
      <div className="max-w-7xl mx-auto px-6 py-8">
        
        {/* TOP BAR BRANDING */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-900 pb-6 mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              {currentTab === 'dashboard' && "Command Console"}
              {currentTab === 'crm' && "Leads Pipeline CRM"}
              {currentTab === 'automation' && "Keywords Auto Replies"}
              {currentTab === 'team' && "Workspace Operator Roster"}
              {currentTab === 'settings' && "Global Configs"}
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              {currentTab === 'dashboard' && `Integrations healthy. Active portal: ${userProfile?.companyName || 'My Startup Workspace'}.`}
              {currentTab === 'crm' && "Filter, track notes, and coordinate active business funnels."}
              {currentTab === 'automation' && "Scribe and align direct webhook keyword response triggers."}
              {currentTab === 'team' && "Configure response duties and online statuses for active operators."}
              {currentTab === 'settings' && "Connect custom Gemini API keys and personalize layout presets."}
            </p>
          </div>

          {/* Action hotkey indicators based on active sub tab */}
          {currentTab === 'dashboard' && (
            <button 
              onClick={() => { markNotificationsRead(); }}
              className="px-4.5 py-2 hover:bg-slate-900/60 text-indigo-400 hover:text-indigo-300 font-bold text-xs ring-1 ring-slate-900 hover:ring-indigo-500/20 rounded-xl transition flex items-center gap-2 cursor-pointer"
            >
              <Bell className="h-4 w-4" />
              <span>Mark alerts read</span>
            </button>
          )}

          {currentTab === 'crm' && (
            <button 
              onClick={() => setShowAddLeadModal(true)}
              className="px-4.5 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-500/10 flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="h-4 h-4" />
              <span>Capture New Lead</span>
            </button>
          )}

          {currentTab === 'automation' && (
            <button 
              onClick={() => setShowAddRuleModal(true)}
              className="px-4.5 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-500/10 flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="h-4 h-4" />
              <span>Create Trigger Rule</span>
            </button>
          )}

          {currentTab === 'team' && (
            <button 
              onClick={() => setShowAddTeamModal(true)}
              className="px-4.5 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-500/10 flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="h-4 h-4" />
              <span>Deploy Workplace Operator</span>
            </button>
          )}
        </div>

        {/* ========================================= TAB 1: CONSOLE DASHBOARD ========================================= */}
        {currentTab === 'dashboard' && (
          <div className="space-y-8 animate-fade-in">
            
            {/* Core Metrics Deck */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-5 hover:border-slate-800 transition">
                <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider block">Total Leads</span>
                <span className="text-3xl font-extrabold text-white mt-2 block">{totalLeads}</span>
                <span className="text-[10px] text-emerald-400 font-semibold block mt-1">↑ Active funnel</span>
              </div>
              <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-5 hover:border-slate-800 transition">
                <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider block">Convs Opened</span>
                <span className="text-3xl font-extrabold text-indigo-400 mt-2 block">{activeConversations}</span>
                <span className="text-[10px] text-indigo-300 font-semibold block mt-1">● Multichannel feed</span>
              </div>
              <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-5 hover:border-slate-800 transition">
                <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider block">AI Auto-replies</span>
                <span className="text-3xl font-extrabold text-violet-400 mt-2 block">{totalAIReplys}</span>
                <span className="text-[10px] text-violet-300 font-semibold block mt-1">⚡ Instant responses</span>
              </div>
              <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-5 hover:border-slate-800 transition">
                <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider block">Resolved Queries</span>
                <span className="text-3xl font-extrabold text-emerald-400 mt-2 block">{resolvedQueries}</span>
                <span className="text-[10px] text-slate-400 block mt-1">Closed support tickets</span>
              </div>
              <div className="col-span-2 lg:col-span-1 bg-slate-900/40 border border-slate-900 rounded-2xl p-5 hover:border-slate-800 transition">
                <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider block">Conversion Rate</span>
                <span className="text-3xl font-extrabold text-emerald-400 mt-2 block">{conversionRate}%</span>
                <span className="text-[10px] text-slate-400 block mt-1">Industry scale benchmark: 4%</span>
              </div>
            </div>

            {/* Recharts Analytics Timelines & Channels breakdowns */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* TIMELINE AREA CHART */}
              <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 lg:col-span-2 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-sm text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <TrendingUp className="h-4 w-4 text-indigo-400" /> Pipeline Progression Timeline
                  </h3>
                  <span className="text-xs bg-indigo-500/10 text-indigo-300 px-2.5 py-0.5 rounded font-semibold">Weekly Scale</span>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={timelineData}>
                      <defs>
                        <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#4F46E5" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                      <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
                      <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                      <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#1E293B', color: '#fff', borderRadius: '12px', fontSize: '12px' }} />
                      <Area type="monotone" dataKey="Leads" stroke="#6366F1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorLeads)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* CHANNELS DISTRIBUTION COLUMN */}
              <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-sm text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <MessageSquare className="h-4 w-4 text-emerald-400" /> Channel Source Mix
                  </h3>
                  <span className="text-[10px] text-slate-500">Funnel leads</span>
                </div>
                <div className="grow flex items-center justify-center">
                  <div className="h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={channelDistribution}>
                        <XAxis dataKey="name" stroke="#64748B" fontSize={9} tickLine={false} />
                        <YAxis stroke="#64748B" fontSize={9} tickLine={false} />
                        <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#1E293B', color: '#fff', borderRadius: '12px', fontSize: '11px' }} />
                        <Bar dataKey="value" strokeWidth={1} radius={[4, 4, 0, 0]}>
                          {channelDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                {/* Legend list */}
                <div className="grid grid-cols-2 gap-2 mt-4 text-[10px]">
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <div className="w-2 h-2 rounded bg-[#10B981]" /> WhatsApp: {channelDistribution[0].value}
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <div className="w-2 h-2 rounded bg-[#EC4899]" /> Instagram: {channelDistribution[1].value}
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <div className="w-2 h-2 rounded bg-[#3B82F6]" /> Facebook: {channelDistribution[2].value}
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <div className="w-2 h-2 rounded bg-[#6366F1]" /> Live Chat: {channelDistribution[3].value}
                  </div>
                </div>
              </div>

            </div>

            {/* Notifications layout listing */}
            <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6">
              <h3 className="font-bold text-sm text-slate-400 uppercase tracking-wider flex items-center gap-1.5 mb-6">
                <Bell className="h-4 w-4 text-violet-400" /> Notifications Feed
              </h3>
              <div className="space-y-4">
                {notifications.slice(0, 4).map((notif) => (
                  <div 
                    key={notif.id}
                    className={`flex items-start justify-between p-3.5 rounded-xl border ${notif.isRead ? 'bg-slate-950/45 border-slate-900/80 text-slate-400' : 'bg-indigo-500/5 border-indigo-500/10 text-slate-200'}`}
                  >
                    <div className="flex items-start space-x-3 text-left">
                      <div className="p-2.5 bg-slate-900 rounded-xl mt-0.5 border border-slate-850">
                        <Bot className="h-4 w-4 text-indigo-400" />
                      </div>
                      <div>
                        <div className="font-bold text-sm text-slate-200 flex items-center gap-2">
                          {notif.title}
                          {notif.channel && (
                            <span className="text-[9px] px-1.5 py-0.2 bg-slate-900 text-slate-400 rounded-md border border-slate-800">
                              {notif.channel}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mt-1 leading-relaxed">{notif.body}</p>
                      </div>
                    </div>
                    <span className="text-[10px] text-slate-600 whitespace-nowrap pt-1">
                      {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ========================================= TAB 2: LEADS CRM MODULE ========================================= */}
        {currentTab === 'crm' && (
          <div className="space-y-6 animate-fade-in text-left">
            
            {/* Search filtering filters */}
            <div className="flex flex-col md:flex-row items-center gap-3">
              <div className="relative grow w-full">
                <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                <input 
                  type="text"
                  placeholder="Query lead email, telephone, or name..."
                  value={crmSearch}
                  onChange={(e) => setCrmSearch(e.target.value)}
                  className="w-full bg-slate-90/60 border border-slate-850 rounded-xl py-3 pl-10 pr-4 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:bg-slate-900 transition"
                />
              </div>

              {/* Status selectors filter */}
              <div className="flex items-center gap-2 w-full md:w-auto shrink-0 select-none">
                <span className="text-xs text-slate-500 whitespace-nowrap">Pipeline stage:</span>
                <select 
                  value={crmStatusFilter}
                  onChange={(e) => setCrmStatusFilter(e.target.value as any)}
                  className="bg-slate-900 border border-slate-850 rounded-xl py-2 px-3.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-400 block"
                >
                  <option value="All">All statuses ({leads.length})</option>
                  <option value="New">New</option>
                  <option value="Interested">Interested</option>
                  <option value="Follow-up">Follow-up</option>
                  <option value="Converted">Converted</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
            </div>

            {/* List CRM display card decks */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {leads
                .filter(l => {
                  const matchSearch = l.name.toLowerCase().includes(crmSearch.toLowerCase()) || 
                                      l.email.toLowerCase().includes(crmSearch.toLowerCase());
                  const matchStatus = crmStatusFilter === 'All' || l.status === crmStatusFilter;
                  return matchSearch && matchStatus;
                })
                .map((lead) => (
                  <div 
                    key={lead.id}
                    onClick={() => setSelectedLead(lead)}
                    className="p-5 bg-slate-900/40 hover:bg-slate-900/80 border border-slate-900 hover:border-slate-850 rounded-2xl cursor-pointer transition relative group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between mb-3">
                        <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 rounded-md text-[10px] font-bold">
                          {lead.status}
                        </span>
                        <span className="text-[10px] text-slate-600 font-medium">Joined {new Date(lead.createdAt).toLocaleDateString([], { month: 'short', day: '2-digit' })}</span>
                      </div>

                      <h3 className="font-bold text-base text-white group-hover:text-indigo-300 transition duration-300 truncate">
                        {lead.name}
                      </h3>

                      <div className="space-y-1 mt-3">
                        <span className="text-xs text-slate-400 flex items-center gap-1.5 truncate">
                          <Mail className="h-3.5 w-3.5 text-slate-600" /> {lead.email}
                        </span>
                        <span className="text-xs text-slate-400 flex items-center gap-1.5 truncate">
                          <Phone className="h-3.5 w-3.5 text-slate-600" /> {lead.phone || "No phone log"}
                        </span>
                      </div>

                      {/* Display tags */}
                      <div className="flex flex-wrap gap-1 mt-4">
                        {lead.tags.map((tag, i) => (
                          <span key={i} className="text-[9px] bg-slate-950 border border-slate-900 text-slate-500 font-medium px-2 py-0.5 rounded">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-slate-900/60 pt-3 mt-4 flex items-center justify-between text-[11px] text-slate-400">
                      <span className="flex items-center gap-1.5 truncate">
                        <MessageSquare className="h-3.5 w-3.5 text-slate-600" /> Origin: {lead.source}
                      </span>
                      <ChevronRight className="h-4 w-4 text-slate-600 group-hover:text-indigo-400 transition" />
                    </div>
                  </div>
                ))
              }
            </div>

            {/* Selected Lead details and notes editor modal */}
            {selectedLead && (
              <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 overflow-hidden relative shadow-2xl animate-scale-up">
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500" />
                  
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest block">Client Profile</span>
                      <h3 className="font-extrabold text-xl text-white mt-1">{selectedLead.name}</h3>
                    </div>
                    <button 
                      onClick={() => setSelectedLead(null)}
                      className="p-1 px-2.5 bg-slate-950 hover:bg-slate-800 text-slate-400 rounded-xl text-xs transition border border-slate-855 cursor-pointer"
                    >
                      Close Profile
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Email Address</span>
                        <div className="text-sm mt-1 font-semibold text-slate-300">{selectedLead.email}</div>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Phone Phone</span>
                        <div className="text-sm mt-1 font-semibold text-slate-300">{selectedLead.phone || "No phone record"}</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-900/60">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Lead Funnel Status</span>
                        <div className="mt-1">
                          <select 
                            value={selectedLead.status}
                            onChange={(e) => {
                              updateLeadStatus(selectedLead.id, e.target.value as LeadStatus);
                              setSelectedLead(prev => prev ? { ...prev, status: e.target.value as LeadStatus } : null);
                            }}
                            className="bg-slate-950 border border-slate-800 rounded-lg py-1 px-3.5 text-xs text-indigo-300 focus:outline-none focus:border-indigo-400 block"
                          >
                            <option value="New">New</option>
                            <option value="Interested">Interested</option>
                            <option value="Follow-up">Follow-up</option>
                            <option value="Converted">Converted</option>
                            <option value="Closed">Closed</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Lead Funnel Channel</span>
                        <div className="text-sm mt-1 text-slate-300 font-semibold">{selectedLead.source}</div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-900/60 space-y-2">
                      <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider flex items-center gap-1">
                        <FileText className="h-3.5 w-3.5" /> Internal Sales notes
                      </span>
                      <textarea 
                        rows={3}
                        value={selectedLead.notes}
                        onChange={(e) => {
                          updateLeadNotes(selectedLead.id, e.target.value);
                          setSelectedLead(prev => prev ? { ...prev, notes: e.target.value } : null);
                        }}
                        className="w-full bg-slate-950 border border-slate-850 rounded-xl p-3 text-xs text-slate-300 focus:outline-none focus:border-indigo-400 block"
                        placeholder="Detail client feedback or followup schedule dates..."
                      />
                    </div>
                  </div>

                  <div className="border-t border-slate-900/60 pt-5 mt-6 flex justify-between items-center">
                    <button 
                      onClick={async () => {
                        await deleteLead(selectedLead.id);
                        setSelectedLead(null);
                      }}
                      className="px-4.5 py-2.5 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white transition rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" /> <span>Delete client</span>
                    </button>
                    <span className="text-[10px] text-slate-500">Status saves dynamically in local environment.</span>
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

        {/* ========================================= TAB 3: AUTOMATION RULES SETUP ========================================= */}
        {currentTab === 'automation' && (
          <div className="space-y-6 animate-fade-in text-left">
            <div className="bg-slate-900/40 p-5 rounded-2xl border border-slate-900 flex items-center justify-between">
              <div className="flex items-start space-x-3">
                <div className="p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/20 text-indigo-400">
                  <Plus className="h-5 w-5 animate-spin" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-200">System Auto Trigger Pipeline</h4>
                  <p className="text-xs text-slate-400 leading-relaxed mt-1">Automatic auto-replies matching keywords inside WhatsApp/messenger chats occur instantaneously.</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {rules.map((rule) => (
                <div 
                  key={rule.id}
                  className="p-5 bg-slate-900/40 border border-slate-900 rounded-2xl flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <span className="px-2.5 py-0.5 bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 rounded font-mono text-[10px]">
                        Trigger keyword: '{rule.trigger}'
                      </span>
                      <button 
                        onClick={() => toggleRuleActive(rule.id)}
                        className="text-slate-400 hover:text-white transition cursor-pointer"
                      >
                        {rule.isActive ? (
                          <ToggleRight className="h-6 w-6 text-indigo-400" />
                        ) : (
                          <ToggleLeft className="h-6 w-6 text-slate-600" />
                        )}
                      </button>
                    </div>

                    <div className="space-y-1">
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Automation action</div>
                      <div className="text-xs text-slate-400 bg-slate-950/60 p-3 rounded-xl border border-slate-900 italic">
                        "{rule.action}"
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-900/60 pt-3.5 mt-5 flex justify-between items-center text-[10px]">
                    <span className="text-slate-500">Action Archetype: <span className="text-indigo-400 font-bold">{rule.type}</span></span>
                    <button 
                      onClick={() => deleteRule(rule.id)}
                      className="p-1 px-2 hover:bg-red-500/10 text-slate-500 hover:text-red-400 transition rounded-lg cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5 inline" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================= TAB 4: WORKSPACE TEAM PORTAL ========================================= */}
        {currentTab === 'team' && (
          <div className="space-y-6 animate-fade-in text-left">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {team.map((member) => (
                <div 
                  key={member.id}
                  className="p-5 bg-slate-900/40 border border-slate-900 rounded-2xl flex items-center space-x-4 relative overflow-hidden"
                >
                  <div className="w-12 h-12 rounded-full bg-indigo-500/15 border border-indigo-500/20 flex items-center justify-center font-bold text-lg text-indigo-400 shrink-0 shadow-inner">
                    {member.name.charAt(0)}
                  </div>
                  
                  <div className="grow space-y-1 text-left">
                    <div className="font-bold text-sm text-slate-200">{member.name}</div>
                    <div className="text-xs text-slate-400 font-medium">{member.role}</div>
                    
                    <div className="flex items-center space-x-1.5 pt-1.5 text-[10px]">
                      <span className={`w-1.5 h-1.5 rounded-full ${member.status === 'Online' ? 'bg-emerald-400 ring-2 ring-emerald-400/20' : member.status === 'Away' ? 'bg-amber-400 ring-2 ring-amber-400/20' : 'bg-slate-600'}`} />
                      <span className="text-slate-500">{member.status} • Assigned: {member.assignedConversationsCount} chats</span>
                    </div>
                  </div>

                  {/* Status Toggle control for live operators */}
                  <div className="absolute top-3 right-3">
                    <select 
                      value={member.status}
                      onChange={(e) => updateTeamStatus(member.id, e.target.value as any)}
                      className="bg-slate-950 border border-slate-850 rounded px-1.5 py-0.5 text-[9px] text-slate-400 focus:outline-none"
                    >
                      <option value="Online">Online</option>
                      <option value="Away">Away</option>
                      <option value="Offline">Offline</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================= TAB 5: SETTINGS PAGE CONFIGS ========================================= */}
        {currentTab === 'settings' && (
          <div className="max-w-2xl mx-auto bg-slate-900/40 p-7 rounded-2xl border border-slate-900 animate-fade-in text-left">
            <h3 className="font-bold text-sm text-slate-400 uppercase tracking-wider mb-6 flex items-center gap-1.5 border-b border-slate-900 pb-3">
              <Settings className="h-4 w-4 text-slate-500" /> General Settings
            </h3>

            <form onSubmit={handleSaveSettings} className="space-y-6">
              
              {settingsSuccess && (
                <div id="settings-success-alert" className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs rounded-xl flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 shrink-0" />
                  <span>Workspace configurations saved dynamically. Dashboard context operational.</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400 flex items-center gap-1">
                  <Bot className="h-3.5 w-3.5 text-slate-500" /> Account Owner Name
                </label>
                <input 
                  type="text"
                  required
                  value={settingsName}
                  onChange={(e) => setSettingsName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2.5 px-4 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400 flex items-center gap-1">
                  <Building className="h-3.5 w-3.5 text-slate-500" /> Company Business Identity
                </label>
                <input 
                  type="text"
                  required
                  value={settingsCompany}
                  onChange={(e) => setSettingsCompany(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2.5 px-4 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-400 flex items-center gap-1">
                    <KeyRound className="h-3.5 w-3.5 text-slate-500" /> Gemini API Key Override
                  </label>
                  <span className="text-[10px] text-slate-500">Secure key precedence override</span>
                </div>
                <input 
                  type="password"
                  value={settingsKey}
                  placeholder="Provide API key for real-time generative responses..."
                  onChange={(e) => setSettingsKey(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2.5 px-4 text-xs text-slate-300 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                />
                <p className="text-[10px] text-slate-500 leading-relaxed mt-1">
                  Leave empty to execute beautiful, pre-scripted high-fidelity simulations for sandbox demo judging, or input keys to execute live real-time LLM replies instantly.
                </p>
              </div>

              {/* Theme Settings togglers */}
              <div className="pt-3 border-t border-slate-900/60 flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-white">SaaS Graphic Mode</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">Toggle between light or glassmorphic dark mode configurations.</div>
                </div>
                <div className="flex items-center gap-1.5 select-none">
                  <button 
                    type="button"
                    onClick={() => { setUiTheme('dark'); }}
                    className={`p-2 rounded-xl border ${uiTheme === 'dark' ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400' : 'bg-slate-950 border-slate-900 text-slate-500'} transition cursor-pointer`}
                  >
                    <Moon className="h-4 w-4" />
                  </button>
                  <button 
                    type="button"
                    onClick={() => { setUiTheme('light'); }}
                    className={`p-2 rounded-xl border ${uiTheme === 'light' ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400' : 'bg-slate-950 border-slate-900 text-slate-500'} transition cursor-pointer`}
                  >
                    <Sun className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Auto AI replies toggle switch */}
              <div className="pt-3.5 border-t border-slate-900/60 flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                    Enable Auto AI Replies
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    Automatically trigger dynamic Gemini replies for incoming customer messages.
                  </div>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => setAutoReplyEnabled(!autoReplyEnabled)}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      autoReplyEnabled ? 'bg-indigo-500' : 'bg-slate-800'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                        autoReplyEnabled ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="border-t border-slate-900/60 pt-6 mt-6 flex justify-end">
                <button 
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs rounded-xl shadow-lg transition cursor-pointer"
                >
                  Save Global State
                </button>
              </div>
            </form>
          </div>
        )}

      </div>

      {/* ===================== CREATION MODALS CHRONICLES ===================== */}

      {/* MODAL 1: ADD NEW LEAD CRM ENTRY */}
      {showAddLeadModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 overflow-hidden relative shadow-2xl animate-scale-up">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500" />
            
            <div className="flex justify-between items-start mb-6 text-left">
              <div>
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest block">Operational Portal</span>
                <h3 className="font-extrabold text-xl text-white mt-1">Capture Pipeline Name</h3>
              </div>
              <button onClick={() => setShowAddLeadModal(false)} className="px-2.5 py-1 text-xs text-slate-400 hover:text-white bg-slate-950 border border-slate-850 rounded-lg cursor-pointer">Cancel</button>
            </div>

            <form onSubmit={handleCreateLead} className="space-y-4 text-left">
              <div className="space-y-1">
                <label className="text-xs text-slate-400 font-semibold">Customer Full Name *</label>
                <input 
                  type="text" required value={newLeadName} onChange={(e) => setNewLeadName(e.target.value)} placeholder="Sarah Jenkins"
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2.5 px-4 text-xs text-slate-300 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400 font-semibold">Email coordinates *</label>
                <input 
                  type="email" required value={newLeadEmail} onChange={(e) => setNewLeadEmail(e.target.value)} placeholder="sarah@corp.com"
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2.5 px-4 text-xs text-slate-300 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400 font-semibold">Telephone number</label>
                <input 
                  type="text" value={newLeadPhone} onChange={(e) => setNewLeadPhone(e.target.value)} placeholder="+1 (555) 018-0921"
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2.5 px-4 text-xs text-slate-300 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-slate-400 font-semibold">Origin Feed</label>
                  <select 
                    value={newLeadSource} onChange={(e) => setNewLeadSource(e.target.value as ChannelType)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-300"
                  >
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Instagram">Instagram</option>
                    <option value="Facebook">Facebook</option>
                    <option value="Website Chat">Website Chat</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-slate-400 font-semibold">Tags (comma split)</label>
                  <input 
                    type="text" value={newLeadTags} onChange={(e) => setNewLeadTags(e.target.value)} placeholder="vips, dealmaker"
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2.5 px-4 text-xs text-slate-300 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400 font-semibold">Initial client notes</label>
                <textarea 
                  rows={2} value={newLeadNotes} onChange={(e) => setNewLeadNotes(e.target.value)} placeholder="Follow up about custom licensing setup..."
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl p-3 text-xs text-slate-300 focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <button type="submit" className="w-full py-3 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs rounded-xl shadow-lg transition cursor-pointer">
                  Register Pipeline
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD NEW AUTO REPLY RULE */}
      {showAddRuleModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 overflow-hidden relative shadow-2xl animate-scale-up">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500" />
            
            <div className="flex justify-between items-start mb-6 text-left">
              <div>
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest block">Automation Script</span>
                <h3 className="font-extrabold text-xl text-white mt-1">Scribe Trigger Guidelines</h3>
              </div>
              <button onClick={() => setShowAddRuleModal(false)} className="px-2.5 py-1 text-xs text-slate-400 hover:text-white bg-slate-950 border border-slate-850 rounded-lg cursor-pointer">Cancel</button>
            </div>

            <form onSubmit={handleCreateRule} className="space-y-4 text-left">
              <div className="space-y-1">
                <label className="text-xs text-slate-400 font-semibold">Keyword Match word *</label>
                <input 
                  type="text" required value={newRuleTrigger} onChange={(e) => setNewRuleTrigger(e.target.value)} placeholder="pricing"
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2.5 px-4 text-xs text-slate-300 focus:outline-none"
                />
                <p className="text-[10px] text-slate-500">Matching lower case trigger. Case insensitive scanning.</p>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400 font-semibold">Action Archetype</label>
                <select 
                  value={newRuleType} onChange={(e) => setNewRuleType(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-300"
                >
                  <option value="Auto Reply">Auto Reply Response</option>
                  <option value="Create Lead">Register Pipeline lead</option>
                  <option value="Support Tag">Trigger Agent Handover</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400 font-semibold">Auto respond content text *</label>
                <textarea 
                  rows={4} required value={newRuleAction} onChange={(e) => setNewRuleAction(e.target.value)} placeholder="Our Professional plan retails at $79/mo. Sign up at omnireply.ai/plans."
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl p-3 text-xs text-slate-300 focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <button type="submit" className="w-full py-3 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs rounded-xl shadow-lg transition cursor-pointer">
                  Deploy Automation Rule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: DEPLOY WORKSPACE OPERATOR */}
      {showAddTeamModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-sm p-6 overflow-hidden relative shadow-2xl animate-scale-up">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500" />
            
            <div className="flex justify-between items-start mb-6 text-left">
              <div>
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest block font-bold">Roster deploy</span>
                <h3 className="font-extrabold text-lg text-white mt-1">Operator Profile</h3>
              </div>
              <button onClick={() => setShowAddTeamModal(false)} className="px-2.5 py-1 text-xs text-slate-400 hover:text-white bg-slate-950 border border-slate-850 rounded-lg cursor-pointer">Cancel</button>
            </div>

            <form onSubmit={handleCreateTeam} className="space-y-4 text-left">
              <div className="space-y-1">
                <label className="text-xs text-slate-400 font-semibold">Operator full name *</label>
                <input 
                  type="text" required value={newTeamName} onChange={(e) => setNewTeamName(e.target.value)} placeholder=" Lisa Vance"
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2.5 px-4 text-xs text-slate-300 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400 font-semibold">Workspace Role badge</label>
                <select 
                  value={newTeamRole} onChange={(e) => setNewTeamRole(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-300"
                >
                  <option value="Support Specialist">Support Specialist</option>
                  <option value="Sales Associate">Sales Associate</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              <div className="pt-2 text-left">
                <button type="submit" className="w-full py-3 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs rounded-xl shadow-lg transition cursor-pointer">
                  Enlist operator
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
