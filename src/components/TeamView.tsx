import React, { useState } from 'react';
import { useApp, TeamMember } from '../context/AppContext';
import { Plus, Trash2, Mail, Shield, UserCheck, X } from 'lucide-react';

export default function TeamView() {
  const { teamMembers, addTeamMember, updateTeamMemberStatus, deleteTeamMember, conversations } = useApp();

  // Dialog fields
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<TeamMember['role']>('Agent');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    await addTeamMember({
      name: name.trim(),
      email: email.trim(),
      role,
      status: 'online',
      avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80'
    });

    setName('');
    setEmail('');
    setRole('Agent');
    setShowModal(false);
  };

  // Compute live assigned chats count per team member
  const getAssignedChatsCount = (memberId: string) => {
    return conversations.filter(c => c.assigneeId === memberId && c.status !== 'resolved').length;
  };

  return (
    <div id="team-layout-main" className="space-y-6">
      
      {/* Header action panel */}
      <div id="team-heading" className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">Team Management</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Monitor operator desk routes, verify online/offline seats, and assign conversation nodes.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-bold text-xs rounded-xl flex items-center space-x-1 shadow hover:opacity-95 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Onboard Staff Seat</span>
        </button>
      </div>

      {/* Grid of Team Cards */}
      <div id="team-grid" className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {teamMembers.map((member) => {
          const chatCount = getAssignedChatsCount(member.id);
          return (
            <div 
              key={member.id} 
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="space-y-4">
                {/* Profile header row */}
                <div className="flex items-center space-x-3.5">
                  <div className="relative">
                    <img 
                      src={member.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'} 
                      alt={member.name}
                      className="h-12 w-12 rounded-full object-cover border border-slate-100 dark:border-slate-800"
                    />
                    {/* Status dot indicator */}
                    <span className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white dark:border-slate-900 ${
                      member.status === 'online' ? 'bg-emerald-500' : 'bg-slate-400'
                    }`} />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm sm:text-base tracking-tight">{member.name}</h3>
                    <span className={`inline-block px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${
                      member.role === 'Owner' ? 'bg-indigo-500/10 text-indigo-500' :
                      member.role === 'Admin' ? 'bg-cyan-500/10 text-cyan-500' : 'bg-slate-200/20 text-slate-400'
                    }`}>
                      {member.role}
                    </span>
                  </div>
                </div>

                {/* Email details row */}
                <div className="space-y-1.5 font-sans text-xs">
                  <p className="text-slate-400 dark:text-slate-500 flex items-center">
                    <Mail className="h-3.5 w-3.5 mr-1" />
                    <span>{member.email}</span>
                  </p>
                  
                  {/* Status switcher slider */}
                  <div className="flex items-center justify-between text-[11px] border-t border-slate-100 dark:border-slate-800 pt-3">
                    <span className="text-slate-400 font-bold">Desk Status</span>
                    <button
                      type="button"
                      onClick={() => updateTeamMemberStatus(member.id, member.status === 'online' ? 'offline' : 'online')}
                      className={`font-semibold shrink-0 uppercase text-[9px] px-2 py-0.5 rounded transition-all cursor-pointer ${
                        member.status === 'online' 
                          ? 'bg-emerald-500/10 text-emerald-500 hover:opacity-90' 
                          : 'bg-slate-100 dark:bg-slate-950 text-slate-400 hover:opacity-90'
                      }`}
                    >
                      {member.status === 'online' ? '● Online' : '○ Ofline'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Chat allocation statistics footer */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-3 mt-4 flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-sans tracking-wide">
                  Active allocated: <strong>{chatCount} threads</strong>
                </span>
                
                {member.role !== 'Owner' && (
                  <button
                    type="button"
                    onClick={() => deleteTeamMember(member.id)}
                    className="text-[10px] font-bold text-red-500 hover:text-red-700 flex items-center space-x-1"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Dismiss</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* NEW TEAM ONBOARD MODAL */}
      {showModal && (
        <div id="new-team-modal" className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 max-w-sm w-full rounded-2xl shadow-2xl p-6 relative">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-red-500"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="font-extrabold text-sm sm:text-base border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
              Add New Team Operator
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 font-sans text-xs">
              <div>
                <label className="block font-bold text-slate-400 mb-1">Operator FullName</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Liam Sterling"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-400 mb-1">Business Email ID</label>
                <input
                  type="email"
                  required
                  placeholder="liam@business.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-400 mb-1">Clearance Role Grade</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as any)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 font-bold focus:outline-none"
                >
                  <option value="Agent">Agent (Assigned Chats & Status)</option>
                  <option value="Admin">Admin (Full CRM + Automation Settings)</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-600 hover:opacity-95 text-white font-bold tracking-wide cursor-pointer"
              >
                Onboard Team Member
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
