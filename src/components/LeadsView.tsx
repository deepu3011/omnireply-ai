import React, { useState } from 'react';
import { useApp, Lead } from '../context/AppContext';
import { 
  Plus, 
  Search, 
  Filter, 
  Edit3, 
  Trash2, 
  DollarSign, 
  Mail, 
  Phone, 
  ArrowUpDown,
  Tag,
  X
} from 'lucide-react';

export default function LeadsView() {
  const { leads, addLead, updateLead, deleteLead } = useApp();

  // Search parameters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | Lead['status']>('all');

  // Edit / Add Modal control parameters
  const [modalType, setModalType] = useState<'add' | 'edit' | null>(null);
  const [selectedLeadId, setSelectedLeadId] = useState<string>('');
  
  // Modal Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [status, setStatus] = useState<Lead['status']>('New');
  const [tagsInput, setTagsInput] = useState('');
  const [value, setValue] = useState<number>(1000);
  const [notes, setNotes] = useState('');

  // Handle lead select for Edit Modal
  const openEditModal = (lead: Lead) => {
    setSelectedLeadId(lead.id);
    setName(lead.name);
    setEmail(lead.email);
    setPhone(lead.phone);
    setStatus(lead.status);
    setTagsInput(lead.tags.join(', '));
    setValue(lead.value);
    setNotes(lead.notes);
    setModalType('edit');
  };

  const openAddModal = () => {
    setName('');
    setEmail('');
    setPhone('');
    setStatus('New');
    setTagsInput('');
    setValue(1500);
    setNotes('');
    setModalType('add');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const tagList = tagsInput.split(',').map(t => t.trim()).filter(t => t !== '');

    const leadData = {
      name,
      email,
      phone,
      status,
      tags: tagList,
      value: Number(value),
      notes
    };

    if (modalType === 'add') {
      await addLead(leadData);
    } else if (modalType === 'edit') {
      await updateLead(selectedLeadId, leadData);
    }

    setModalType(null);
  };

  // Filter list by criteria
  const filteredLeads = leads.filter(l => {
    const matchesSearch = l.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          l.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          l.notes.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || l.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div id="leads-crm-view" className="space-y-6">
      
      {/* View Header with Trigger action */}
      <div id="leads-header" className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">Leads CRM</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Pipeline tracking of your business opportunities synced securely with Firestore.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-bold text-xs rounded-xl flex items-center space-x-1 shadow hover:opacity-95 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add New CRM Lead</span>
        </button>
      </div>

      {/* Filter Row options card */}
      <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Search Input text */}
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search name, emails or notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-cyan-500"
          />
        </div>

        {/* Filter buttons selector */}
        <div className="flex items-center space-x-1.5 w-full sm:w-auto overflow-x-auto">
          {['all', 'New', 'Interested', 'Follow-up', 'Converted', 'Closed'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st as any)}
              className={`px-3 py-1.5 text-[10px] uppercase font-black rounded-lg shrink-0 transition-colors ${
                statusFilter === st
                  ? 'bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-cyan-500 font-extrabold'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* CRM opportunities tabular list */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-extrabold bg-slate-50/50 dark:bg-slate-950/20">
                <th className="p-4">Contact Opportunity</th>
                <th className="p-4">Deal Stage Status</th>
                <th className="p-4">Est Value</th>
                <th className="p-4 hidden md:table-cell">Details / Tags</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredLeads.map((lead) => (
                <tr key={lead.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                  <td className="p-4">
                    <div className="font-bold text-slate-900 dark:text-slate-100">{lead.name}</div>
                    <div className="text-[10px] text-slate-400 space-y-0.5 mt-1">
                      <p className="flex items-center"><Mail className="h-3 w-3 mr-1 shrink-0" /> {lead.email}</p>
                      <p className="flex items-center"><Phone className="h-3 w-3 mr-1 shrink-0" /> {lead.phone}</p>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`inline-block px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                      lead.status === 'Converted' ? 'bg-emerald-500/10 text-emerald-500' :
                      lead.status === 'Interested' ? 'bg-cyan-500/10 text-cyan-500' :
                      lead.status === 'Follow-up' ? 'bg-orange-500/10 text-orange-500' :
                      lead.status === 'New' ? 'bg-blue-500/10 text-blue-500' : 'bg-slate-300/15 text-slate-400'
                    }`}>
                      {lead.status}
                    </span>
                  </td>
                  <td className="p-4 font-black text-slate-900 dark:text-slate-200">
                    ${lead.value.toLocaleString()}
                  </td>
                  <td className="p-4 hidden md:table-cell max-w-xs">
                    <p className="text-slate-500 dark:text-slate-400 text-[10px] truncate mb-1.5">{lead.notes || 'No description comments logged.'}</p>
                    <div className="flex flex-wrap gap-1">
                      {lead.tags.map(t => (
                        <span key={t} className="bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800/80 rounded px-1.5 py-0.5 text-[8px] font-bold text-slate-400">{t}</span>
                      ))}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center space-x-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(lead)}
                        className="p-1 px-1.5 border border-slate-200 dark:border-slate-800 rounded bg-slate-50 dark:bg-slate-950 text-slate-500 hover:text-cyan-500 hover:border-cyan-500/40"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteLead(lead.id)}
                        className="p-1 px-1.5 border border-slate-200 dark:border-slate-800 rounded bg-slate-50 dark:bg-slate-950 text-slate-500 hover:text-red-500 hover:border-red-500/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredLeads.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-xs text-slate-400">
                    No leads opportunity logged currently.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* FULL SCREEN OPPORTUNITY DIALOG DIALOG (ADD / EDIT MODALS) */}
      {modalType && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 max-w-md w-full rounded-2xl shadow-2xl p-6 relative">
            <button
              type="button"
              onClick={() => setModalType(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-red-500"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="font-extrabold text-sm sm:text-base border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
              {modalType === 'add' ? 'Add Prospect Lead to CRM' : 'Modify CRM Opportunity Details'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4 font-sans text-xs">
              <div>
                <label className="block font-bold text-slate-400 mb-1">Customer FullName</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Sarah Jenkins"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-400 mb-1">Email ID</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="sjenkins@corp.io"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-400 mb-1">Mobile Phone</label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(415) 555-1022"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-400 mb-1">Estimated Value ($)</label>
                  <input
                    type="number"
                    required
                    value={value}
                    onChange={(e) => setValue(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-400 mb-1">Deal Status Stage</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 font-bold focus:outline-none"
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
                <label className="block font-bold text-slate-400 mb-1">CRM Segment Tags (comma-separated)</label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="Enterprise, SaaS, HighPriority"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 focus:outline-none placeholder:text-[10px]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-400 mb-1">Internal Supervisor Notes</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="Inquired about WhatsApp auto-responders features..."
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-600 hover:opacity-95 text-white font-bold tracking-wide cursor-pointer"
              >
                Save opportunity
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
