import React, { useState, useEffect, useRef } from 'react';
import { useApp, Message, Conversation } from '../context/AppContext';
import { 
  Send, 
  Sparkles, 
  Phone, 
  Mail, 
  User, 
  CheckCircle, 
  Clock, 
  Tag, 
  UserCheck, 
  AlertCircle, 
  MoreVertical,
  Bot
} from 'lucide-react';

export default function InboxView() {
  const { 
    conversations, 
    messages, 
    addMessage, 
    updateConversationStatus, 
    updateConversationPriority, 
    assignConversation, 
    generateAIReply,
    leads,
    updateLead,
    teamMembers
  } = useApp();

  // Active view states
  const [activeChannel, setActiveChannel] = useState<'all' | 'WhatsApp' | 'Instagram' | 'Facebook' | 'Website Chat'>('all');
  const [selectedConvId, setSelectedConvId] = useState<string>('');
  const [textInput, setTextInput] = useState('');
  
  // Custom states for Gemini flow
  const [aiLoading, setAiLoading] = useState(false);
  const [typingSimulated, setTypingSimulated] = useState(false);

  // Auto-scroll chat window
  const chatScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Select first conversation by default on load
    if (conversations.length > 0 && !selectedConvId) {
      setSelectedConvId(conversations[0].id);
    }
  }, [conversations, selectedConvId]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, selectedConvId, aiLoading, typingSimulated]);

  // Filters calculation
  const filteredConversations = conversations.filter(c => {
    if (activeChannel === 'all') return true;
    return c.channel === activeChannel;
  });

  const activeConv = conversations.find(c => c.id === selectedConvId);
  const currentMessages = selectedConvId ? (messages[selectedConvId] || []) : [];
  
  // Find linked lead
  const activeLead = activeConv ? leads.find(l => l.name.toLowerCase() === activeConv.customerName.toLowerCase()) : null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim() || !selectedConvId) return;

    const textToSend = textInput;
    setTextInput('');
    
    // Add manual agent reply to flow
    await addMessage(selectedConvId, textToSend, 'agent');
  };

  // GEMINI AUTO REPLY GENERATE ACTION
  const handleAIReplyGeneration = async () => {
    if (!selectedConvId) return;
    
    setAiLoading(true);
    setTypingSimulated(true);

    try {
      // Setup extra context prompt parameters to supply Gemini with leads details for precision reply!
      const leadContext = activeLead 
        ? `Customer Name: ${activeLead.name}, Current Status: ${activeLead.status}, Notes: ${activeLead.notes}` 
        : '';
      
      const draftedResponse = await generateAIReply(selectedConvId, leadContext);

      // Typing animation simulator delay
      setTimeout(async () => {
        setTypingSimulated(false);
        await addMessage(selectedConvId, draftedResponse, 'ai');
        setAiLoading(false);
      }, 1000);

    } catch (err) {
      console.error(err);
      setTypingSimulated(false);
      setAiLoading(false);
    }
  };

  // Lead tagging list update handler
  const [newTagInput, setNewTagInput] = useState('');
  const handleAddTag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLead || !newTagInput.trim()) return;
    const currentTags = activeLead.tags || [];
    if (!currentTags.includes(newTagInput.trim())) {
      await updateLead(activeLead.id, { tags: [...currentTags, newTagInput.trim()] });
    }
    setNewTagInput('');
  };

  const handleRemoveTag = async (tagToRemove: string) => {
    if (!activeLead) return;
    const currentTags = activeLead.tags || [];
    await updateLead(activeLead.id, { tags: currentTags.filter(t => t !== tagToRemove) });
  };

  return (
    <div className="h-full border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 shadow-sm flex flex-col md:flex-row overflow-hidden" style={{ height: 'calc(100vh - 120px)' }}>
      
      {/* LEFT: Channel Sidebar & Threads list */}
      <div className="w-full md:w-80 border-r border-slate-200 dark:border-slate-800 flex flex-col">
        {/* Channel selection row */}
        <div className="p-3 border-b border-slate-100 dark:border-slate-800 flex overflow-x-auto space-x-1.5 scrollbar-thin">
          {['all', 'WhatsApp', 'Instagram', 'Facebook', 'Website Chat'].map((chan) => (
            <button
              key={chan}
              type="button"
              onClick={() => setActiveChannel(chan as any)}
              className={`px-2.5 py-1 text-[10px] font-extrabold rounded-lg shrink-0 transition-colors ${
                (activeChannel === chan)
                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-950 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              {chan === 'all' ? 'All Chats' : chan}
            </button>
          ))}
        </div>

        {/* Threads List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 bg-slate-50/50 dark:bg-slate-950/20">
          {filteredConversations.map((conv) => {
            const isSelected = conv.id === selectedConvId;
            return (
              <div
                key={conv.id}
                onClick={() => setSelectedConvId(conv.id)}
                className={`p-3.5 cursor-pointer hover:bg-slate-100/50 dark:hover:bg-slate-900/40 transition-colors flex flex-col gap-1.5 ${
                  isSelected ? 'bg-cyan-500/5 dark:bg-cyan-500/5 border-l-4 border-cyan-500' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[11px] sm:text-xs tracking-tight">{conv.customerName}</span>
                  <span className={`text-[9px] font-sans px-2 py-0.5 rounded-full uppercase font-black ${
                    conv.channel === 'WhatsApp' ? 'bg-emerald-500/10 text-emerald-500' :
                    conv.channel === 'Instagram' ? 'bg-pink-500/10 text-pink-500' :
                    conv.channel === 'Facebook' ? 'bg-blue-500/10 text-blue-500' : 'bg-cyan-500/10 text-cyan-500'
                  }`}>
                    {conv.channel}
                  </span>
                </div>
                
                <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate leading-snug">
                  {conv.lastMessage}
                </p>

                <div className="flex items-center justify-between text-[8px] font-bold text-slate-400 mt-1">
                  <span className={`px-1.5 py-0.5 rounded uppercase ${
                    conv.priority === 'high' ? 'bg-red-500/10 text-red-500' :
                    conv.priority === 'medium' ? 'bg-orange-500/10 text-orange-500' : 'bg-slate-300/10 text-slate-500'
                  }`}>
                    {conv.priority} Priority
                  </span>
                  <span className="flex items-center">
                    <Clock className="h-2.5 w-2.5 mr-0.5" />
                    {new Date(conv.lastMessageAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            );
          })}

          {filteredConversations.length === 0 && (
            <div className="text-center py-12 text-xs text-slate-400">
              No conversational threads matched for selected channel.
            </div>
          )}
        </div>
      </div>

      {/* CENTER: Main Chat Box Pane */}
      <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-slate-900">
        {activeConv ? (
          <>
            {/* Thread Header details row */}
            <div className="p-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/20">
              <div className="flex items-center space-x-3">
                <div className="h-8 w-8 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-bold text-xs text-slate-600 dark:text-slate-300">
                  {activeConv.customerName.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-xs sm:text-sm tracking-tight">{activeConv.customerName}</h3>
                  <p className="text-[9px] text-slate-400 flex items-center">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 mr-1" />
                    Source: {activeConv.channel} integration
                  </p>
                </div>
              </div>

              {/* Status and priority controller toggles */}
              <div className="flex items-center space-x-2">
                {/* Priority Selector */}
                <select
                  value={activeConv.priority}
                  onChange={(e) => updateConversationPriority(activeConv.id, e.target.value as any)}
                  className="bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[10px] sm:text-xs rounded-lg px-2 py-1 font-bold text-slate-600 dark:text-slate-300 focus:outline-none"
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                </select>

                {/* Status Selector */}
                <select
                  value={activeConv.status}
                  onChange={(e) => updateConversationStatus(activeConv.id, e.target.value as any)}
                  className="bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[10px] sm:text-xs rounded-lg px-2 py-1 font-bold text-slate-600 dark:text-cyan-400 focus:outline-none"
                >
                  <option value="open">🟢 Open</option>
                  <option value="pending">🟡 Pending</option>
                  <option value="resolved">✅ Resolved</option>
                </select>
              </div>
            </div>

            {/* Chats messages streams timeline */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={chatScrollRef}>
              {currentMessages.map((msg) => {
                const isCustomer = msg.sender === 'customer';
                const isAI = msg.sender === 'ai';
                return (
                  <div key={msg.id} className={`flex ${isCustomer ? 'justify-start' : 'justify-end'}`}>
                    <div className={`p-3 rounded-2xl max-w-[80%] shadow-sm ${
                      isCustomer 
                        ? 'bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 rounded-tl-none' 
                        : isAI 
                          ? 'bg-gradient-to-tr from-cyan-600 to-blue-600 text-white rounded-tr-none'
                          : 'bg-indigo-600 text-white rounded-tr-none'
                    }`}>
                      {isAI && (
                        <div className="flex items-center space-x-1 mb-1 text-[9px] font-sans font-black uppercase text-cyan-200">
                          <Bot className="h-3 w-3" />
                          <span>OmniReply AI responded</span>
                        </div>
                      )}
                      {!isCustomer && !isAI && (
                        <div className="flex items-center space-x-1 mb-1 text-[9px] font-sans font-black uppercase text-indigo-200">
                          <User className="h-3 w-3" />
                          <span>Agent replied</span>
                        </div>
                      )}
                      
                      <p className="text-xs tracking-wide leading-relaxed font-sans">{msg.text}</p>
                      
                      <p className={`text-[8px] mt-1 text-right ${isCustomer ? 'text-slate-400' : 'text-white/60'}`}>
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                );
              })}

              {/* Live Gemini Auto replies typing bubble simulation */}
              {typingSimulated && (
                <div className="flex justify-end">
                  <div className="bg-gradient-to-tr from-cyan-600 to-blue-600 text-white p-3 rounded-2xl rounded-tr-none max-w-[80%] shadow flex items-center space-x-2">
                    <Sparkles className="h-3.5 w-3.5 animate-spin" />
                    <span className="text-xs italic">Gemini drafting auto-reply...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Input send messaging textform */}
            <div className="p-3 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                {/* Fast AI Assist triggers */}
                <button
                  type="button"
                  onClick={handleAIReplyGeneration}
                  disabled={aiLoading}
                  className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-600 text-white hover:opacity-95 text-xs font-bold flex items-center space-x-1.5 shadow shadow-cyan-500/10 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                  <span>Generate AI Auto-Reply</span>
                </button>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold italic">
                  Pressing Assist utilizes Gemini:3.5-flash
                </span>
              </div>

              <form onSubmit={handleSend} className="flex items-center space-x-2">
                <input
                  type="text"
                  placeholder={`Write response to ${activeConv.customerName}...`}
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  className="flex-1 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:border-cyan-500 text-slate-900 dark:text-slate-100"
                />
                <button
                  type="submit"
                  className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-cyan-500 hover:border-cyan-500/40 transition-colors cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8">
            <AlertCircle className="h-10 w-10 mb-2 animate-bounce" />
            <p className="text-xs">Select or initiate a conversation thread from the left list.</p>
          </div>
        )}
      </div>

      {/* RIGHT: Customer Detail Profiles & Assignments CRM Panel */}
      {activeConv && (
        <div id="customer-profile-drawer" className="w-full md:w-64 border-t md:border-t-0 md:border-l border-slate-200 dark:border-slate-800 flex flex-col p-4 space-y-5 overflow-y-auto bg-slate-50/50 dark:bg-slate-950/20">
          <div>
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Customer Profile</h4>
            {activeLead ? (
              <div className="space-y-3 font-sans text-xs">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400">FullName</label>
                  <p className="font-bold">{activeLead.name}</p>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 flex items-center">
                    <Mail className="h-3 w-3 mr-1" /> Contact Email
                  </label>
                  <p className="text-[11px] truncate">{activeLead.email || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 flex items-center">
                    <Phone className="h-3 w-3 mr-1" /> Mobile Phone
                  </label>
                  <p className="text-[11px]">{activeLead.phone || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400">CRM Deal Status</label>
                  <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-bold mt-0.5 ${
                    activeLead.status === 'Converted' ? 'bg-emerald-500/10 text-emerald-500' :
                    activeLead.status === 'Interested' ? 'bg-cyan-500/10 text-cyan-500' :
                    activeLead.status === 'Follow-up' ? 'bg-orange-500/10 text-orange-500' : 'bg-slate-300/15 text-slate-400'
                  }`}>
                    {activeLead.status}
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-3 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-center text-[10px] text-slate-400">
                No active CRM leads logged for this contact name yet.
              </div>
            )}
          </div>

          {/* Quick Assign Operator Dropdown */}
          <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center">
              <UserCheck className="h-3.5 w-3.5 mr-1" /> Assign Conversation
            </h4>
            <select
              value={activeConv.assigneeId}
              onChange={(e) => assignConversation(activeConv.id, e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[11px] rounded-lg p-2 font-bold focus:outline-none"
            >
              <option value="">Unassigned</option>
              {teamMembers.map(member => (
                <option key={member.id} value={member.id}>
                  {member.name} ({member.role})
                </option>
              ))}
            </select>
          </div>

          {/* Tag Manager CRM Segment */}
          {activeLead && (
            <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center">
                <Tag className="h-3.5 w-3.5 mr-1" /> CRM Segment Tags
              </h4>
              
              {/* Tags Display list */}
              <div className="flex flex-wrap gap-1 mb-2">
                {(activeLead.tags || []).map((t) => (
                  <span 
                    key={t} 
                    className="inline-flex items-center bg-slate-100 dark:bg-slate-950 rounded-md px-1.5 py-0.5 text-[9px] font-semibold border border-slate-200 dark:border-slate-800"
                  >
                    <span>{t}</span>
                    <button 
                      type="button" 
                      onClick={() => handleRemoveTag(t)} 
                      className="ml-1 text-[10px] text-red-500 hover:text-red-700"
                    >
                      ×
                    </button>
                  </span>
                ))}
                {(activeLead.tags || []).length === 0 && (
                  <span className="text-[10px] text-slate-400 italic">No tags applied yet.</span>
                )}
              </div>

              {/* Tag append form */}
              <form onSubmit={handleAddTag} className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="New tag..."
                  value={newTagInput}
                  onChange={(e) => setNewTagInput(e.target.value)}
                  className="flex-1 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[10px] rounded-lg px-2 py-1 focus:outline-none"
                />
                <button 
                  type="submit" 
                  className="px-2 py-1 bg-cyan-500 hover:bg-cyan-600 text-white font-bold text-[10px] rounded-lg text-center"
                >
                  Apply
                </button>
              </form>
            </div>
          )}

        </div>
      )}
    </div>
  );
}
