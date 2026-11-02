import React, { useState } from 'react';
import { INITIAL_LEADS } from './growthState';

const KANBAN_COLUMNS = [
  { id: 'Sourced', label: '1. Sourced', color: 'border-slate-300 bg-slate-50/50' },
  { id: 'Contacted', label: '2. Contacted', color: 'border-blue-300 bg-blue-50/30' },
  { id: 'Replied', label: '3. Replied', color: 'border-cyan-300 bg-cyan-50/30' },
  { id: 'Meeting Scheduled', label: '4. Meeting Scheduled', color: 'border-indigo-300 bg-indigo-50/30' },
  { id: 'Proposal Sent', label: '5. Proposal Sent', color: 'border-amber-300 bg-amber-50/30' },
  { id: 'Closed Won', label: '6. Closed Won', color: 'border-emerald-300 bg-emerald-50/30' }
];

export default function LeadPipelineKanban({
  leads = INITIAL_LEADS,
  onUpdateLeads,
  currentEngineer,
  showToast
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [draggedLeadId, setDraggedLeadId] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Lead Form State
  const [newClient, setNewClient] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newCity, setNewCity] = useState('New Braunfels, TX');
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
    if (showToast) showToast(`Moved lead to stage: "${nextStatus}"`, 'info');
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
      targetService: newService.trim(),
      value: newValue.trim() || '$3,000',
      status: 'Sourced',
      assignedTo: currentEngineer.name,
      assignedEmail: currentEngineer.email,
      createdAt: new Date().toISOString().slice(0, 10),
      notes: newNotes.trim() || 'Sourced via Google Maps / LinkedIn outreach.'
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

    const matchEngineer =
      selectedFilter === 'All' ||
      lead.assignedTo === selectedFilter ||
      lead.assignedEmail === currentEngineer.email;

    return matchSearch && matchEngineer;
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header & Controls */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 bg-cyan-50 px-2.5 py-0.5 rounded-full border border-cyan-200">
              Commercial Deal Flow
            </span>
            <span className="text-xs text-slate-400">·</span>
            <span className="text-xs font-semibold text-slate-500">
              {filteredLeads.length} Total Custom Software Clients
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            B2B Lead Pipeline (Kanban Board)
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage custom software clients through the 6-stage sales cycle from Sourced to Closed Won.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Search Box */}
          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search company, client, city..."
              className="pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500 w-52 sm:w-64 transition"
            />
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <i className="fa-solid fa-magnifying-glass text-xs"></i>
            </div>
          </div>

          {/* Quick Add Button */}
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2 text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white rounded-xl shadow-sm transition flex items-center gap-2"
          >
            <i className="fa-solid fa-plus text-cyan-400"></i>
            Add Prospect
          </button>
        </div>
      </div>

      {/* Kanban Board Horizontal Scroll Container */}
      <div className="overflow-x-auto pb-6">
        <div className="flex gap-5 min-w-[1300px]">
          {KANBAN_COLUMNS.map((col) => {
            const columnLeads = filteredLeads.filter((l) => l.status === col.id);
            const totalValue = columnLeads.reduce((acc, curr) => {
              const num = parseInt(curr.value.replace(/[^0-9]/g, '')) || 0;
              return acc + num;
            }, 0);

            return (
              <div
                key={col.id}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, col.id)}
                className={`flex-1 min-w-[210px] rounded-2xl border ${col.color} p-4 flex flex-col transition-all duration-200 min-h-[560px]`}
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/70">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-slate-900 tracking-tight">
                      {col.label}
                    </span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white text-slate-700 shadow-2xs border border-slate-200">
                      {columnLeads.length}
                    </span>
                  </div>
                  {totalValue > 0 && (
                    <span className="text-[11px] font-bold text-cyan-700 font-mono">
                      ${totalValue.toLocaleString()}
                    </span>
                  )}
                </div>

                {/* Cards List */}
                <div className="space-y-3 flex-1 overflow-y-auto pr-1">
                  {columnLeads.length === 0 ? (
                    <div className="h-32 border-2 border-dashed border-slate-200/80 rounded-xl flex items-center justify-center text-center p-3 text-slate-400 text-xs">
                      Drop lead here
                    </div>
                  ) : (
                    columnLeads.map((lead) => (
                      <div
                        key={lead.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, lead.id)}
                        className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-grab active:cursor-grabbing select-none group"
                      >
                        {/* Company & Deal Value */}
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <h4 className="text-xs font-black text-slate-900 leading-snug group-hover:text-cyan-700 transition">
                            {lead.company}
                          </h4>
                          <span className="text-xs font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md shrink-0 border border-emerald-100 font-mono">
                            {lead.value}
                          </span>
                        </div>

                        {/* Contact Person & City */}
                        <div className="text-[11px] text-slate-600 font-medium mb-2 flex items-center gap-1.5">
                          <i className="fa-solid fa-user text-[10px] text-slate-400"></i>
                          <span>{lead.name}</span>
                          <span className="text-slate-300">·</span>
                          <span className="text-slate-500">{lead.city}</span>
                        </div>

                        {/* Target Service Tag */}
                        <div className="mb-2.5">
                          <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200/60">
                            {lead.targetService}
                          </span>
                        </div>

                        {/* Notes preview */}
                        {lead.notes && (
                          <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed mb-3 bg-slate-50 p-2 rounded-lg border border-slate-100">
                            {lead.notes}
                          </p>
                        )}

                        {/* Card Footer: Assigned Engineer & Stage Mover */}
                        <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
                          <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-cyan-500"></span>
                            {lead.assignedTo.split(' ')[0]}
                          </span>

                          {/* Quick Advance Button (for mobile or click-based moves) */}
                          <div className="flex items-center gap-1">
                            {col.id !== 'Sourced' && (
                              <button
                                onClick={() => {
                                  const colIdx = KANBAN_COLUMNS.findIndex((c) => c.id === col.id);
                                  if (colIdx > 0) moveLeadStage(lead.id, KANBAN_COLUMNS[colIdx - 1].id);
                                }}
                                title="Move Back"
                                className="w-5 h-5 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center text-[10px]"
                              >
                                <i className="fa-solid fa-chevron-left"></i>
                              </button>
                            )}

                            {col.id !== 'Closed Won' && (
                              <button
                                onClick={() => {
                                  const colIdx = KANBAN_COLUMNS.findIndex((c) => c.id === col.id);
                                  if (colIdx < KANBAN_COLUMNS.length - 1)
                                    moveLeadStage(lead.id, KANBAN_COLUMNS[colIdx + 1].id);
                                }}
                                title="Advance Stage"
                                className="w-5 h-5 rounded hover:bg-cyan-50 text-cyan-600 flex items-center justify-center text-[10px] font-bold"
                              >
                                <i className="fa-solid fa-chevron-right"></i>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add New Lead Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-fadeIn">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-xl p-6 relative">
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>

            <h3 className="text-lg font-black text-slate-900 mb-1">Source New Custom Software Client</h3>
            <p className="text-xs text-slate-500 mb-5">
              Add a B2B prospect discovered via LinkedIn, Upwork, or Google Maps scraping.
            </p>

            <form onSubmit={handleAddLead} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Client Name</label>
                  <input
                    type="text"
                    required
                    value={newClient}
                    onChange={(e) => setNewClient(e.target.value)}
                    placeholder="e.g. Dr. Thomas Lee"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Company / Business</label>
                  <input
                    type="text"
                    required
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    placeholder="e.g. River City Clinic"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Target City / Territory</label>
                  <input
                    type="text"
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    placeholder="e.g. New Braunfels, TX"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Estimated Value</label>
                  <input
                    type="text"
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    placeholder="e.g. $4,000"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Target Custom Solution</label>
                <select
                  value={newService}
                  onChange={(e) => setNewService(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                >
                  <option value="Custom Web & Mobile App">Custom Web & Mobile App (React/Node)</option>
                  <option value="Healthcare & Patient Booking Portal">Healthcare & Patient Booking Portal</option>
                  <option value="Logistics & Fleet Tracking SaaS">Logistics & Fleet Tracking SaaS</option>
                  <option value="Real Estate CRM & Listing Engine">Real Estate CRM & Listing Engine</option>
                  <option value="AI Agent & Document Parser (NexaAI)">AI Agent & Document Parser (NexaAI)</option>
                  <option value="Tax Compliance Automation (NovaTax)">Tax Compliance Automation (NovaTax)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Outreach Notes / Pain Point</label>
                <textarea
                  rows={2}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="e.g. Found on Google Maps with 4.8 stars but zero online booking facility..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                ></textarea>
              </div>

              <div className="pt-3 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold shadow-sm"
                >
                  Insert Into Pipeline
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
