import React, { useState, useRef, useEffect } from 'react';
import { useSaaS } from './SaaSContext';
import { Conversation, Message, ChannelType, ConversationPriority, Lead } from '../types';
import { 
  Bot, 
  Send, 
  Sparkles, 
  User, 
  Tag, 
  Mail, 
  Phone, 
  Calendar, 
  AlertTriangle, 
  CheckCircle, 
  MessageCircle, 
  Instagram, 
  Facebook, 
  Search, 
  Hash, 
  CornerDownLeft, 
  ShieldAlert,
  SlidersHorizontal,
  FileText,
  Info,
  UserPlus,
  ShieldCheck,
  UserCheck
} from 'lucide-react';

export default function InboxSection() {
  const { 
    conversations, 
    messages, 
    leads, 
    addMessage, 
    resolveConversation, 
    updateConversationPriority, 
    generateAIReply,
    customGeminiKey,
    autoReplyEnabled,
    setAutoReplyEnabled,
    aiTypingMap,
    addLead,
    linkConversationLead
  } = useSaaS();

  // Selected state
  const [selectedChannel, setSelectedChannel] = useState<ChannelType | 'All'>('All');
  const [selectedConvId, setSelectedConvId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [inputText, setInputText] = useState('');
  const [showProfile, setShowProfile] = useState(true);

  // Quick Lead generation states
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);
  const [quickEmail, setQuickEmail] = useState('');
  const [quickPhone, setQuickPhone] = useState('');
  const [quickNotes, setQuickNotes] = useState('');
  const [quickTags, setQuickTags] = useState('');
  const [quickStatus, setQuickStatus] = useState<'New' | 'Interested' | 'Follow-up' | 'Converted'>('New');

  // AI Loading indicators
  const [aiLoading, setAiLoading] = useState(false);
  const [aiStatusMessage, setAiStatusMessage] = useState('');

  // Chat message container scroll ref
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto select first conversation on channel load
  const filteredConvs = conversations.filter(c => {
    const matchChannel = selectedChannel === 'All' || c.channel === selectedChannel;
    const matchQuery = c.customerName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                       c.lastMessage.toLowerCase().includes(searchQuery.toLowerCase());
    return matchChannel && matchQuery;
  });

  const activeConv = conversations.find(c => c.id === (selectedConvId || filteredConvs[0]?.id));

  // Auto select conv id if stale
  useEffect(() => {
    if (filteredConvs.length > 0 && (!selectedConvId || !filteredConvs.some(c => c.id === selectedConvId))) {
      setSelectedConvId(filteredConvs[0].id);
    }
  }, [selectedChannel, conversations]);

  // Scroll to bottom helper
  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    } else {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, selectedConvId]);

  // Messages in this conversation
  const activeMessages = messages.filter(m => m.conversationId === activeConv?.id);
  
  // Associated Lead info
  const activeLead = leads.find(l => l.id === activeConv?.leadId);

  // Send human agent message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeConv) return;

    const textToSend = inputText;
    setInputText('');
    await addMessage(activeConv.id, textToSend, 'Agent');
  };

  // Generate Gemini reply routing to server proxy API
  const handleGenerateAIReply = async () => {
    if (!activeConv) return;
    setAiLoading(true);
    setAiStatusMessage(customGeminiKey ? "Invoking Gemini 3.5-Flash..." : "Generating realistic offline-fallback reply...");

    try {
      const generatedReply = await generateAIReply(activeConv.id);
      
      // Simulate typewriter effect in chat for realistic AI presentation
      for (let i = 1; i <= 3; i++) {
        await new Promise(r => setTimeout(r, 400));
        setAiStatusMessage(`Structuring auto-reply... ${".".repeat(i)}`);
      }

      await addMessage(activeConv.id, generatedReply, 'AI');
    } catch (error) {
      console.error("AI Reply generation failed", error);
    } finally {
      setAiLoading(false);
      setAiStatusMessage('');
    }
  };

  const getChannelConfig = (channel: ChannelType) => {
    switch (channel) {
      case 'WhatsApp':
        return { icon: MessageCircle, color: 'text-green-400 bg-green-500/10 border-green-500/20', badge: 'bg-emerald-500/20 text-emerald-300' };
      case 'Instagram':
        return { icon: Instagram, color: 'text-pink-400 bg-pink-500/10 border-pink-500/20', badge: 'bg-pink-500/20 text-pink-300' };
      case 'Facebook':
        return { icon: Facebook, color: 'text-blue-400 bg-blue-500/10 border-blue-500/20', badge: 'bg-blue-500/20 text-blue-300' };
      case 'Website Chat':
        return { icon: Bot, color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20', badge: 'bg-indigo-500/20 text-indigo-300' };
    }
  };

  const getPriorityStyle = (priority: ConversationPriority) => {
    switch (priority) {
      case 'High': return 'text-red-400 bg-red-500/10 border border-red-500/20';
      case 'Medium': return 'text-yellow-400 bg-yellow-500/10 border border-yellow-500/20';
      case 'Low': return 'text-slate-400 bg-slate-500/10 border border-slate-500/20';
    }
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-slate-950 text-slate-100 overflow-hidden font-sans border-b border-slate-900 rounded-b-2xl">
      
      {/* 2. CHATS LIST SIDEBAR - Thread listings */}
      <div className="w-64 lg:w-72 xl:w-80 border-r border-slate-900 bg-slate-950 flex flex-col flex-shrink-0 h-full transition-all duration-150">
        
        {/* Thread search */}
        <div className="p-4 border-b border-slate-900">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
            <input 
              type="text"
              placeholder="Search conversation..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 pl-9 pr-4 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition"
            />
          </div>
        </div>

        {/* Sleek Horizontal Pills Row representing Unified Webhook Channels */}
        <div className="px-4 py-3 flex items-center gap-2 overflow-x-auto border-b border-slate-900 scrollbar-none select-none shrink-0">
          <button
            onClick={() => setSelectedChannel('All')}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition whitespace-nowrap cursor-pointer shrink-0 ${
              selectedChannel === 'All'
                ? 'bg-indigo-500 text-white font-medium'
                : 'bg-slate-900 text-slate-400 hover:bg-slate-850 hover:text-slate-200 border border-slate-850'
            }`}
          >
            All ({conversations.length})
          </button>
          {(['WhatsApp', 'Instagram', 'Facebook', 'Website Chat'] as ChannelType[]).map((ch) => {
            const count = conversations.filter(c => c.channel === ch).length;
            const isSelected = selectedChannel === ch;
            return (
              <button
                key={ch}
                onClick={() => setSelectedChannel(ch)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition whitespace-nowrap cursor-pointer shrink-0 ${
                  isSelected
                    ? 'bg-indigo-500 text-white font-medium'
                    : 'bg-slate-900 text-slate-400 hover:bg-slate-850 hover:text-slate-200 border border-slate-850'
                }`}
              >
                {ch === 'Website Chat' ? 'Web' : ch} ({count})
              </button>
            );
          })}
        </div>

        {/* Thread scroll wrapper */}
        <div className="overflow-y-auto grow p-3 space-y-1">
          {filteredConvs.length === 0 ? (
            <div className="text-center py-12 text-slate-600 text-xs font-semibold">
              No conversations found.
            </div>
          ) : (
            filteredConvs.map((conv) => {
              const chConfig = getChannelConfig(conv.channel);
              const isSelected = activeConv?.id === conv.id;

              return (
                <div 
                  key={conv.id}
                  onClick={() => setSelectedConvId(conv.id)}
                  className={`p-3 rounded-xl cursor-pointer transition relative group border text-left ${isSelected ? 'bg-slate-905 border-slate-850 bg-slate-900 shadow-inner' : 'bg-transparent border-transparent hover:bg-slate-900/30'}`}
                >
                  <div className="flex items-start justify-between mb-1.5">
                    <span className="font-bold text-sm text-slate-200 truncate pr-2">
                      {conv.customerName}
                    </span>
                    <span className="text-[10px] text-slate-500 whitespace-nowrap">
                      {new Date(conv.lastMessageAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-1 mb-2 pr-6">
                    {conv.lastMessage}
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-1.5">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-semibold whitespace-nowrap ${chConfig.badge}`}>
                        {conv.channel}
                      </span>
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${getPriorityStyle(conv.priority)}`}>
                        {conv.priority}
                      </span>
                    </div>

                    {conv.status === 'Open' ? (
                      <span className="h-2 w-2 rounded-full bg-indigo-500 animate-ping" title="Active conversation" />
                    ) : (
                      <span className="text-[10px] text-slate-500 font-medium">Closed</span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Thread list bottom card: Gemini Auto-Response Status Toggler */}
        <div className="p-4 border-t border-slate-900 bg-slate-950/80 shrink-0">
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-850 flex items-center justify-between gap-3 text-left">
            <div className="flex items-center space-x-2.5">
              <Bot className="h-4 w-4 text-indigo-400 animate-pulse" />
              <div>
                <span className="text-[11px] font-bold text-slate-200 block leading-tight">Gemini Auto-AI</span>
                <span className="text-[9px] text-slate-500 block leading-none mt-0.5">
                  {customGeminiKey ? "Live LLM Engine" : "High Simulation"}
                </span>
              </div>
            </div>
            <div className="flex items-center">
              <button
                type="button"
                onClick={() => setAutoReplyEnabled(!autoReplyEnabled)}
                className={`relative inline-flex h-4.5 w-8 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  autoReplyEnabled ? 'bg-indigo-550' : 'bg-slate-700'
                }`}
                style={{ backgroundColor: autoReplyEnabled ? '#6366f1' : '#334155' }}
              >
                <span
                  className={`pointer-events-none inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                    autoReplyEnabled ? 'translate-x-3.5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. MAJOR CHAT CONTAINER - Scroll bubbles & action headers */}
      <div className="grow bg-slate-950 flex flex-col h-full overflow-hidden relative">
        {activeConv ? (
          <>
            {/* Header elements */}
            <div className="p-4 border-b border-slate-900 flex items-center justify-between bg-slate-950 shrink-0">
              <div className="flex items-center space-x-3 text-left min-w-0">
                <div className="w-9 h-9 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center font-bold text-white shadow-md shrink-0">
                  {activeConv.customerName.charAt(0)}
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-sm sm:text-base text-white flex items-center gap-1.5 min-w-0">
                    <span className="truncate">{activeConv.customerName}</span>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded font-semibold shrink-0 ${getChannelConfig(activeConv.channel).badge}`}>
                      {activeConv.channel}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center">
                    <select 
                      value={activeConv.priority}
                      onChange={(e) => updateConversationPriority(activeConv.id, e.target.value as ConversationPriority)}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold border cursor-pointer focus:outline-none transition-all ${
                        activeConv.priority === 'High' ? 'text-red-400 bg-red-500/10 border-red-500/25' :
                        activeConv.priority === 'Medium' ? 'text-yellow-400 bg-yellow-500/10 border-yellow-500/25' :
                        'text-slate-400 bg-slate-900 border-slate-800'
                      }`}
                    >
                      <option value="Low" className="bg-slate-950 text-slate-300">Low Priority</option>
                      <option value="Medium" className="bg-slate-950 text-yellow-400">Medium Priority</option>
                      <option value="High" className="bg-slate-950 text-red-400">High Priority</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2 shrink-0">
                {autoReplyEnabled && (
                  <span id="auto-reply-active-badge" className="inline-flex items-center px-2 py-1 text-[9px] font-bold bg-indigo-505/10 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-lg animate-pulse whitespace-nowrap">
                    <Sparkles className="h-3 w-3 mr-1" />
                    <span className="hidden xl:inline">Auto-AI Active</span>
                    <span className="xl:hidden">Active</span>
                  </span>
                )}

                {!autoReplyEnabled && (
                  <button 
                    onClick={handleGenerateAIReply}
                    disabled={aiLoading}
                    className="flex items-center space-x-1 px-2.5 py-1.5 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white font-bold text-[10px] rounded-lg shadow-sm cursor-pointer outline-none select-none transition"
                  >
                    <Sparkles className="h-3 w-3 animate-pulse text-indigo-200" />
                    <span className="hidden xl:inline">{aiLoading ? "Drafting..." : "AI Suggest"}</span>
                    <span className="xl:hidden">{aiLoading ? "..." : "Suggest"}</span>
                  </button>
                )}

                {activeConv.status !== 'Resolved' && (
                  <button 
                    onClick={() => resolveConversation(activeConv.id)}
                    className="flex items-center space-x-1 px-2.5 py-1.5 bg-slate-900 hover:bg-slate-850 hover:text-white border border-slate-800 text-slate-300 font-semibold text-[10px] rounded-lg transition cursor-pointer whitespace-nowrap"
                  >
                    <CheckCircle className="h-3 w-3 text-emerald-400" />
                    <span className="hidden xl:inline">Close Room</span>
                    <span className="xl:hidden">Close</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowProfile(!showProfile)}
                  className={`p-1.5 border rounded-lg transition cursor-pointer flex items-center justify-center ${
                    showProfile 
                      ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400' 
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                  title={showProfile ? "Hide Profile Panel" : "Show Profile Panel"}
                >
                  <Info className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Bubble scrolls logs */}
            <div ref={chatContainerRef} className="grow overflow-y-auto p-6 space-y-4 bg-slate-950/40 scrollbar-thin">
              
              {activeMessages.map((msg) => {
                const isCustomer = msg.sender === 'Customer';
                const isAI = msg.sender === 'AI';
                
                return (
                  <div 
                    key={msg.id}
                    className={`flex ${isCustomer ? 'justify-start' : 'justify-end'} animate-fade-in text-left`}
                  >
                    <div className="max-w-[70%] flex items-start space-x-2">
                      {isCustomer && (
                        <div className="w-7 h-7 rounded-full bg-slate-900 border border-slate-800 text-slate-400 flex items-center justify-center font-bold text-xs shrink-0 self-end">
                          {activeConv.customerName.charAt(0)}
                        </div>
                      )}

                      <div className="flex flex-col">
                        <div 
                          className={`rounded-2xl p-4 text-sm shadow-sm relative ${
                            isCustomer 
                              ? 'bg-slate-900 text-slate-100 border border-slate-850 rounded-bl-none' 
                              : isAI
                                ? 'bg-gradient-to-tr from-indigo-950 to-violet-950 border border-indigo-500/20 text-indigo-100 rounded-br-none shadow-indigo-950/20 shadow-md'
                                : 'bg-indigo-600 text-white rounded-br-none'
                          }`}
                        >
                          {/* AI branding badge */}
                          {isAI && (
                            <div className="flex items-center space-x-1 text-[10px] font-bold text-indigo-300 mb-1.5 uppercase">
                              <Sparkles className="h-3 w-3" />
                              <span>Gemini Reply Suggestion</span>
                            </div>
                          )}

                          <p className="whitespace-pre-wrap font-sans leading-relaxed">{msg.text}</p>
                        </div>
                        
                        <span className={`text-[10px] text-slate-600 mt-1 px-1.5 ${isCustomer ? 'text-left' : 'text-right'}`}>
                          {isAI ? "Automated assistant" : msg.sender === 'Agent' ? 'Agent (You)' : 'User inquiries'}{' '}
                          • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Loader indicators during active generation operations */}
              {(aiLoading || (activeConv && aiTypingMap[activeConv.id])) && (
                <div id="ai-typing-indicator" className="flex justify-end text-left animate-fade-in">
                  <div className="max-w-[70%] flex flex-col items-end">
                    <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 border border-indigo-500/20 rounded-2xl p-4 shadow-sm text-indigo-300 rounded-br-none animate-pulse flex flex-col space-y-2">
                      <div className="flex items-center space-x-2 text-xs font-semibold">
                        <Bot className="h-4 w-4 animate-bounce text-indigo-400" />
                        <span>{aiLoading ? aiStatusMessage : "AI is Typing..."}</span>
                      </div>
                      <div className="space-y-1.5 w-48">
                        <div className="h-2 bg-slate-800 rounded w-full" />
                        <div className="h-2 bg-slate-800 rounded w-5/6" />
                        <div className="h-2 bg-slate-800 rounded w-4/6" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input typing panel */}
            <div className="p-4 border-t border-slate-900 bg-slate-950 flex flex-col shrink-0">
              <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
                <input 
                  type="text"
                  placeholder={`Send response to ${activeConv.customerName}...`}
                  value={inputText}
                  disabled={aiLoading}
                  onChange={(e) => setInputText(e.target.value)}
                  className="grow bg-slate-900/60 border border-slate-850 rounded-xl py-3 px-4 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:bg-slate-900 transition"
                />
                <button 
                  type="submit"
                  disabled={!inputText.trim() || aiLoading}
                  className="p-3 bg-indigo-505 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-40 text-white rounded-xl transition cursor-pointer shrink-0"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
              <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2 px-1">
                <span>Enter to submit agent reply</span>
                <span className="flex items-center gap-1">Press <CornerDownLeft className="h-3 w-3 inline" /> to send instant trigger rules</span>
              </div>
            </div>
          </>
        ) : (
          <div className="grow flex flex-col items-center justify-center p-12 text-slate-500">
            <Bot className="h-12 w-12 text-slate-700 animate-pulse mb-4" />
            <span className="font-bold text-lg">No active conversation</span>
            <span className="text-xs text-slate-600 mt-1">Select a webhook channel thread to begin.</span>
          </div>
        )}
      </div>

      {/* 4. CUSTOMER PROFILE SIDEBAR (On RHS of chat window) */}
      {showProfile && (
        <div className="w-64 lg:w-72 xl:w-80 border-l border-slate-900 bg-slate-950/80 p-5 flex flex-col flex-shrink-0 text-left overflow-y-auto h-full transition-all duration-150 scrollbar-thin">
          {activeConv ? (
            <>
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Customer Portfolio</h3>

              <div className="flex flex-col items-center mb-6 text-center border-b border-slate-900 pb-5">
                <div className="w-16 h-16 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center font-bold text-2xl text-indigo-400 mb-3 block shadow-md">
                  {activeConv.customerName.charAt(0)}
                </div>
                <h4 className="font-bold text-lg text-white">{activeConv.customerName}</h4>
                <span className="text-xs text-slate-400 mt-0.5">{activeConv.channel} Client Profile</span>
              </div>

              {/* Profile database details from Lead CRM */}
              {activeLead ? (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1.5_text-slate-405">
                      <Mail className="h-3.5 w-3.5 text-indigo-400" /> <span>Email Coordinates</span>
                    </div>
                    <div className="text-sm text-slate-300 font-medium truncate">{activeLead.email}</div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1.5_text-slate-405">
                      <Phone className="h-3.5 w-3.5 text-indigo-400" /> <span>Phone Number</span>
                    </div>
                    <div className="text-sm text-slate-300 font-medium">{activeLead.phone || "Not specified"}</div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1.5_text-slate-405">
                      <Hash className="h-3.5 w-3.5 text-indigo-400" /> <span>Lead Status</span>
                    </div>
                    <div className="flex mt-1">
                      <span className="px-2 py-0.5 bg-indigo-500/15 text-indigo-300 font-semibold text-xs border border-indigo-500/25 rounded-md">
                        {activeLead.status}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1.5_text-slate-405">
                      <Tag className="h-3.5 w-3.5 text-indigo-400" /> <span>CRM Pipeline Tags</span>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {activeLead.tags.map((tag, i) => (
                        <span key={i} className="text-[9px] bg-slate-900 border border-slate-800 text-slate-400 font-medium px-1.5 py-0.5 rounded">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5 border-t border-slate-900/60 pt-4">
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1.5_text-slate-405">
                      <FileText className="h-3.5 w-3.5 text-indigo-400" /> <span>Internal Notes log</span>
                    </div>
                    <div className="bg-slate-900 border border-slate-850 p-3 rounded-xl text-xs text-slate-400 italic">
                      "{activeLead.notes}"
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {!quickCreateOpen ? (
                    <div className="bg-slate-900 p-4 rounded-xl border border-slate-850 text-center flex flex-col justify-center items-center">
                      <ShieldAlert className="h-6 w-6 text-slate-500 mb-2" />
                      <span className="text-xs text-slate-300 font-bold">Unregistered Contact</span>
                      <p className="text-[10px] text-slate-500 mt-1 leading-relaxed mb-3">
                        This contact is currently unmatched in CRM logs.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setQuickEmail(`${activeConv.customerName.toLowerCase().replace(/\s+/g, '')}@example.com`);
                          setQuickPhone('');
                          setQuickNotes(`Captured from incoming ${activeConv.channel} thread.`);
                          setQuickTags(`Inbound, ${activeConv.channel}`);
                          setQuickStatus('New');
                          setQuickCreateOpen(true);
                        }}
                        className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition-all flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        <span>Convert to CRM Lead</span>
                      </button>
                    </div>
                  ) : (
                    <form 
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const leadObj = await addLead({
                          name: activeConv.customerName,
                          email: quickEmail,
                          phone: quickPhone || '+1 (555) 0100',
                          status: quickStatus,
                          source: activeConv.channel,
                          tags: quickTags ? quickTags.split(',').map(t => t.trim()) : ['Inbound'],
                          notes: quickNotes || 'Direct capture.'
                        });
                        
                        // Link conversation to captured lead ID
                        await linkConversationLead(activeConv.id, leadObj.id);
                        
                        setQuickCreateOpen(false);
                      }}
                      className="bg-slate-900 border border-slate-850 rounded-xl p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-1">
                        <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5 animate-pulse">
                          <UserPlus className="h-3.5 w-3.5 text-indigo-400" /> Capture Lead
                        </span>
                        <button 
                          type="button" 
                          onClick={() => setQuickCreateOpen(false)}
                          className="text-slate-500 hover:text-slate-300 text-xs font-bold"
                        >
                          Cancel
                        </button>
                      </div>

                      <div className="space-y-1 text-left">
                        <label className="block text-[10px] font-semibold text-slate-500 uppercase">Contact Name</label>
                        <input 
                          type="text" 
                          disabled 
                          value={activeConv.customerName}
                          className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-500 focus:outline-none cursor-not-allowed"
                        />
                      </div>

                      <div className="space-y-1 text-left">
                        <label className="block text-[10px] font-semibold text-slate-500 uppercase">Email Coordinates</label>
                        <input 
                          type="email" 
                          required
                          value={quickEmail}
                          onChange={(e) => setQuickEmail(e.target.value)}
                          placeholder="name@company.com"
                          className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                        />
                      </div>

                      <div className="space-y-1 text-left">
                        <label className="block text-[10px] font-semibold text-slate-500 uppercase">Phone Number</label>
                        <input 
                          type="text" 
                          value={quickPhone}
                          onChange={(e) => setQuickPhone(e.target.value)}
                          placeholder="+1 (555) 0123"
                          className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                        />
                      </div>

                      <div className="space-y-1 text-left">
                        <label className="block text-[10px] font-semibold text-slate-500 uppercase">Pipeline Status</label>
                        <select 
                          value={quickStatus}
                          onChange={(e) => setQuickStatus(e.target.value as any)}
                          className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
                        >
                          <option value="New">New</option>
                          <option value="Interested">Interested</option>
                          <option value="Follow-up">Follow-up</option>
                          <option value="Converted">Converted</option>
                        </select>
                      </div>

                      <div className="space-y-1 text-left">
                        <label className="block text-[10px] font-semibold text-slate-500 uppercase">Segment Tags</label>
                        <input 
                          type="text" 
                          value={quickTags}
                          onChange={(e) => setQuickTags(e.target.value)}
                          placeholder="Vip, Enterprise"
                          className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                        />
                      </div>

                      <div className="space-y-1 text-left">
                        <label className="block text-[10px] font-semibold text-slate-500 uppercase">Internal Notes</label>
                        <textarea 
                          rows={2}
                          value={quickNotes}
                          onChange={(e) => setQuickNotes(e.target.value)}
                          placeholder="Take notes..."
                          className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 resize-none"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs rounded-lg transition-all flex items-center justify-center gap-1.5 mt-2 cursor-pointer"
                      >
                        <UserCheck className="h-4 w-4" />
                        <span>Capture CRM Lead</span>
                      </button>
                    </form>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="text-center text-slate-600 text-xs py-12">
              No profile loaded.
            </div>
          )}
        </div>
      )}

    </div>
  );
}
