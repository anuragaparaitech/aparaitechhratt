import React, { useState } from 'react';
import { INITIAL_LEADS } from './growthState';

const KANBAN_COLUMNS = [
  { id: 'Sourced', label: '1. Sourced / Found', color: 'border-slate-300 bg-slate-50/50' },
  { id: 'Connected', label: '2. Client Connected', color: 'border-blue-300 bg-blue-50/30' },
  { id: 'Replied', label: '3. Replied & Interested', color: 'border-cyan-300 bg-cyan-50/30' },
  { id: 'Meeting Scheduled', label: '4. Discovery / Demo', color: 'border-indigo-300 bg-indigo-50/30' },
  { id: 'Proposal Sent', label: '5. Proposal Sent', color: 'border-amber-300 bg-amber-50/30' },
  { id: 'Closed Won', label: '6. Deal Closed (Won)', color: 'border-emerald-300 bg-emerald-50/30' }
];

export default function LeadPipelineKanban({
  leads = INITIAL_LEADS,
  onUpdateLeads,
  currentEngineer,
  isGrowthTL = false,
  showToast
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [draggedLeadId, setDraggedLeadId] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Lead Form State
  const [newClient, setNewClient] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newCity, setNewCity] = useState('Austin, TX');
  const [newChannel, setNewChannel] = useState('LinkedIn');
  const [newService, setNewService] = useState('Custom Web & Mobile App');
  const [newValue, setNewValue] = useState('$3,500');
  const [newNotes, setNewNotes] = useState('');

  // Handle Drag & Drop
  const handleDragStart = (e, leadId) => {
    setDraggedLeadId(leadId);
    e.dataTransfer.setData('text/plain', leadId);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, targetColumnId) => {
    e.preventDefault();
    const leadId = e.dataTransfer.getData('text/plain') || draggedLeadId;
    if (!leadId) return;

    moveLeadStage(leadId, targetColumnId);
    setDraggedLeadId(null);
  };

  const moveLeadStage = (leadId, nextStatus) => {
    const updated = leads.map((l) => (l.id === leadId ? { ...l, status: nextStatus } : l));
    if (onUpdateLeads) onUpdateLeads(updated);
    if (showToast) showToast(`Moved deal to stage: "${nextStatus}"`, 'info');
  };

  const handleAddLead = (e) => {
    e.preventDefault();
    if (!newClient.trim() || !newCompany.trim()) {
      if (showToast) showToast('Please enter client and company name.', 'error');
      return;
    }

    const newLeadObj = {
      id: `lead-${Date.now()}`,
      name: newClient.trim(),
      company: newCompany.trim(),
      city: newCity.trim(),
      industry: 'Custom Software Client',
      channel: newChannel,
      targetService: newService.trim(),
      value: newValue.trim() || '$3,000',
      status: 'Sourced',
      assignedTo: currentEngineer.name,
      assignedEmail: currentEngineer.email,
      createdAt: new Date().toISOString().slice(0, 10),
      notes: newNotes.trim() || `Connected via ${newChannel} outreach.`
    };

    const updated = [newLeadObj, ...leads];
    if (onUpdateLeads) onUpdateLeads(updated);
    if (showToast) showToast(`Added "${newCompany}" to B2B Pipeline!`, 'success');

    setIsAddModalOpen(false);
    setNewClient('');
    setNewCompany('');
    setNewNotes('');
  };

  // Filter leads
  const filteredLeads = leads.filter((lead) => {
    const matchSearch =
      lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.targetService.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.city.toLowerCase().includes(searchTerm.toLowerCase());

    const matchFilter =
      selectedFilter === 'All' ||
      lead.channel === selectedFilter ||
      lead.assignedTo.includes(selectedFilter);

    return matchSearch && matchFilter;
  });

  // Calculate total pipeline value
  const totalPipelineUSD = filteredLeads.reduce((acc, l) => {
    const num = parseInt((l.value || '$0').replace(/[^0-9]/g, '')) || 0;
    return acc + num;
  }, 0);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Header Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-700 bg-cyan-50 px-2.5 py-0.5 rounded-full border border-cyan-200">
              B2B Deal Pipeline
            </span>
            <span className="text-xs text-slate-400">·</span>
            <span className="text-xs font-bold text-slate-500">
              No Telecalling · High-Ticket Custom Software Deals
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Custom Software Client Kanban
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Drag and drop software client accounts across digital connection stages from Sourced to Closed Won.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="px-4 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs">
            <span className="text-slate-500 font-medium">Pipeline Value:</span>{' '}
            <strong className="text-slate-900 font-mono text-sm">${totalPipelineUSD.toLocaleString()}</strong>
          </div>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <i className="fa-solid fa-plus text-cyan-400"></i>
            <span>Log Sourced Client</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <i className="fa-solid fa-magnifying-glass text-xs"></i>
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search company, prospect, tech requirement..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end overflow-x-auto text-xs">
          <span className="text-slate-400 font-bold uppercase text-[10px]">Channel Filter:</span>
          {['All', 'LinkedIn', 'Upwork', 'Cold Email', 'Website Inbound'].map((filter) => (
            <button
              key={filter}
              onClick={() => setSelectedFilter(filter)}
              className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                selectedFilter === filter
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Kanban Board 6 Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 items-start">
        {KANBAN_COLUMNS.map((column) => {
          const colLeads = filteredLeads.filter((l) => l.status === column.id);
          const colTotal = colLeads.reduce((sum, l) => {
            const num = parseInt((l.value || '$0').replace(/[^0-9]/g, '')) || 0;
            return sum + num;
          }, 0);

          return (
            <div
              key={column.id}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, column.id)}
              className={`rounded-2xl border ${column.color} p-3 min-h-[460px] flex flex-col transition`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-200/70">
                <span className="text-xs font-black text-slate-800 tracking-tight">
                  {column.label}
                </span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white text-slate-700 shadow-2xs border border-slate-200">
                  {colLeads.length}
                </span>
              </div>

              {/* Column Total */}
              <div className="text-[10px] text-slate-400 font-mono mb-3 font-semibold">
                ${colTotal.toLocaleString()}
              </div>

              {/* Cards List */}
              <div className="space-y-3 flex-1 overflow-y-auto max-h-[580px] pr-0.5">
                {colLeads.map((lead) => (
                  <div
                    key={lead.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, lead.id)}
                    className="p-3.5 bg-white rounded-xl border border-slate-200/80 shadow-2xs hover:shadow-md transition cursor-grab active:cursor-grabbing space-y-2 group"
                  >
                    {/* Channel & Value */}
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                        {lead.channel === 'LinkedIn' && <i className="fa-brands fa-linkedin text-blue-600"></i>}
                        {lead.channel === 'Upwork' && <i className="fa-brands fa-upwork text-emerald-600"></i>}
                        {lead.channel === 'Cold Email' && <i className="fa-solid fa-envelope text-rose-500"></i>}
                        {lead.channel === 'Website Inbound' && <i className="fa-solid fa-globe text-cyan-600"></i>}
                        <span>{lead.channel || 'LinkedIn'}</span>
                      </span>
                      <span className="text-xs font-black text-slate-900 font-mono">
                        {lead.value}
                      </span>
                    </div>

                    {/* Company & Contact */}
                    <div>
                      <div className="text-xs font-black text-slate-900 tracking-tight leading-snug">
                        {lead.company}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 font-medium">
                        {lead.name} · {lead.city}
                      </div>
                    </div>

                    {/* Target Service */}
                    <div className="text-[11px] text-cyan-800 bg-cyan-50/70 px-2 py-1 rounded-md font-semibold border border-cyan-100/80">
                      {lead.targetService}
                    </div>

                    {/* Notes Snippet */}
                    {lead.notes && (
                      <p className="text-[10px] text-slate-500 line-clamp-2 italic leading-relaxed">
                        "{lead.notes}"
                      </p>
                    )}

                    {/* Engineer Badge & Quick Advance */}
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px]">
                      <span className="text-slate-400 font-medium truncate max-w-[100px]">
                        {lead.assignedTo.split(' ')[0]}
                      </span>

                      {/* Quick Move Arrows */}
                      <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition">
                        {column.id !== 'Sourced' && (
                          <button
                            onClick={() => {
                              const idx = KANBAN_COLUMNS.findIndex((c) => c.id === column.id);
                              if (idx > 0) moveLeadStage(lead.id, KANBAN_COLUMNS[idx - 1].id);
                            }}
                            title="Move back"
                            className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-700 cursor-pointer"
                          >
                            <i className="fa-solid fa-arrow-left text-[9px]"></i>
                          </button>
                        )}
                        {column.id !== 'Closed Won' && (
                          <button
                            onClick={() => {
                              const idx = KANBAN_COLUMNS.findIndex((c) => c.id === column.id);
                              if (idx < KANBAN_COLUMNS.length - 1)
                                moveLeadStage(lead.id, KANBAN_COLUMNS[idx + 1].id);
                            }}
                            title="Advance stage"
                            className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-cyan-600 cursor-pointer"
                          >
                            <i className="fa-solid fa-arrow-right text-[9px]"></i>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Log Sourced Client Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 animate-scaleUp">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
              <h3 className="text-base font-black text-slate-900 tracking-tight">
                Log New Custom Software Prospect
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddLead} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    placeholder="e.g. Austin Logistics Co."
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Decision Maker *
                  </label>
                  <input
                    type="text"
                    required
                    value={newClient}
                    onChange={(e) => setNewClient(e.target.value)}
                    placeholder="e.g. David Miller (CTO)"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    How Client Connected Today
                  </label>
                  <select
                    value={newChannel}
                    onChange={(e) => setNewChannel(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  >
                    <option value="LinkedIn">LinkedIn Sales Nav</option>
                    <option value="Upwork">Upwork Proposal</option>
                    <option value="Cold Email">BlastBee Cold Email</option>
                    <option value="Website Inbound">Website Inbound</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Target City / Region
                  </label>
                  <input
                    type="text"
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    placeholder="e.g. Austin, TX"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Target Custom Software Solution
                  </label>
                  <input
                    type="text"
                    value={newService}
                    onChange={(e) => setNewService(e.target.value)}
                    placeholder="e.g. HIPAA Portal / React Web App"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Estimated Deal Value (USD)
                  </label>
                  <input
                    type="text"
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    placeholder="e.g. $4,500"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-1 focus:ring-cyan-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Client Technical Requirements & Notes
                </label>
                <textarea
                  rows={3}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Specific requirements, existing stack, demo requests, follow-up dates..."
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
                ></textarea>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white rounded-lg cursor-pointer"
                >
                  Add to Sourced Pipeline
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
