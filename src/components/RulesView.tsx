import React, { useState } from 'react';
import { useApp, AutomationRule } from '../context/AppContext';
import { 
  Plus, 
  ToggleLeft, 
  ToggleRight, 
  Trash2, 
  Sparkles, 
  Tag, 
  UserCheck, 
  X,
  AlertCircle 
} from 'lucide-react';

export default function RulesView() {
  const { automationRules, addAutomationRule, toggleAutomationRule, deleteAutomationRule } = useApp();

  // Dialog parameters
  const [showModal, setShowModal] = useState(false);
  const [triggerKeyword, setTriggerKeyword] = useState('');
  const [actionType, setActionType] = useState<AutomationRule['actionType']>('response');
  const [actionValue, setActionValue] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!triggerKeyword.trim() || !actionValue.trim()) return;

    await addAutomationRule({
      triggerKeyword: triggerKeyword.trim(),
      actionType,
      actionValue: actionValue.trim(),
      active: true
    });

    // Reset fields
    setTriggerKeyword('');
    setActionType('response');
    setActionValue('');
    setShowModal(false);
  };

  return (
    <div id="rules-view-main" className="space-y-6">
      
      {/* View Header with Action trigger */}
      <div id="rules-heading-row" className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">Automation Rules</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Define auto-replies or routing triggers that execute instantly upon resolving incoming words.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-bold text-xs rounded-xl flex items-center space-x-1 shadow hover:opacity-95 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Create Trigger Rule</span>
        </button>
      </div>

      {/* Rules Grid cards */}
      <div id="rules-grid" className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {automationRules.map((rule) => (
          <div 
            key={rule.id} 
            className={`p-5 rounded-2xl border bg-white dark:bg-slate-900 shadow-sm flex flex-col justify-between transition-colors ${
              rule.active ? 'border-cyan-500/20 shadow-cyan-500/5' : 'border-slate-200 dark:border-slate-800 opacity-75'
            }`}
          >
            <div className="space-y-3">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <span className="text-[9px] uppercase tracking-widest font-bold text-slate-400">Trigger Keyword</span>
                  <p className="text-sm font-extrabold tracking-tight bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-1 rounded-lg inline-block text-cyan-500">
                    &quot;{rule.triggerKeyword}&quot;
                  </p>
                </div>
                
                {/* Active switch slider */}
                <button
                  type="button"
                  onClick={() => toggleAutomationRule(rule.id, !rule.active)}
                  className="text-slate-400 hover:text-cyan-500"
                >
                  {rule.active ? (
                    <span className="text-xs font-bold text-emerald-500 flex items-center space-x-1 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse mr-1" />
                      Active
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-slate-400 flex items-center bg-slate-100 dark:bg-slate-950 px-2 py-0.5 rounded-md">
                      Inactive
                    </span>
                  )}
                </button>
              </div>

              {/* Action output specification block */}
              <div className="p-3 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800/80 space-y-1 font-sans text-xs">
                <div className="flex items-center space-x-1.5 text-slate-400 font-bold text-[10px]">
                  {rule.actionType === 'response' ? <Sparkles className="h-3 w-3 text-cyan-400" /> :
                   rule.actionType === 'tag' ? <Tag className="h-3 w-3 text-orange-400" /> : <UserCheck className="h-3.5 w-3.5 text-indigo-400" />}
                  <span>ACTION: {rule.actionType === 'response' ? 'AUTO-REPLY MESSAGE' : rule.actionType === 'tag' ? 'APPLY CRM TAG' : 'ROUTE ASSIGN TEAM'}</span>
                </div>
                <p className="text-slate-600 dark:text-slate-350 italic text-[11px] font-sans leading-relaxed truncate">
                  {rule.actionValue}
                </p>
              </div>
            </div>

            {/* Rule footer control actions */}
            <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3 mt-4">
              <span className="text-[10px] text-slate-400 font-semibold">
                Created {new Date(rule.createdAt).toLocaleDateString()}
              </span>
              <button
                type="button"
                onClick={() => deleteAutomationRule(rule.id)}
                className="text-xs text-rose-500 hover:text-rose-700 font-bold flex items-center space-x-1 border border-slate-200 dark:border-slate-800 px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-950"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* NEW RULE FORM MODAL */}
      {showModal && (
        <div id="new-rule-modal" className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 max-w-sm w-full rounded-2xl shadow-2xl p-6 relative">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-red-500"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="font-extrabold text-sm sm:text-base border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
              Create Automation Workflow Rule
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 font-sans text-xs">
              <div>
                <label className="block font-bold text-slate-400 mb-1">Trigger Trigger Keyword (lowercase match)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. pricing, refund, demo"
                  value={triggerKeyword}
                  onChange={(e) => setTriggerKeyword(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-400 mb-1">Execution Action Target</label>
                <select
                  value={actionType}
                  onChange={(e) => setActionType(e.target.value as any)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 font-bold focus:outline-none"
                >
                  <option value="response">Send Automated Text Reply</option>
                  <option value="tag">Apply Tag to CRM Lead Profile</option>
                  <option value="assign">Re-assign Thread to Operator Seat</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-400 mb-1">
                  {actionType === 'response' ? 'Auto-reply Message Text' : actionType === 'tag' ? 'Tag Name' : 'Assignee Staff Name'}
                </label>
                {actionType === 'response' ? (
                  <textarea
                    required
                    placeholder="Hi! Our pricing plans start at just $19/mo..."
                    value={actionValue}
                    onChange={(e) => setActionValue(e.target.value)}
                    rows={3}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 focus:outline-none"
                  />
                ) : (
                  <input
                    type="text"
                    required
                    placeholder={actionType === 'tag' ? 'e.g. Enterprise' : 'e.g. Sarah Connor'}
                    value={actionValue}
                    onChange={(e) => setActionValue(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 focus:outline-none"
                  />
                )}
              </div>

              <div className="p-3 bg-cyan-500/5 text-[10px] text-slate-500 rounded-lg flex items-start space-x-1.5 border border-cyan-500/10">
                <AlertCircle className="h-4 w-4 shrink-0 text-cyan-500" />
                <span>When a client is chatting on an active channel and matches this trigger keyword, OmniReply automatically boots this action instantly on your behalf.</span>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-600 hover:opacity-95 text-white font-bold tracking-wide cursor-pointer"
              >
                Save Automation Trigger
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
