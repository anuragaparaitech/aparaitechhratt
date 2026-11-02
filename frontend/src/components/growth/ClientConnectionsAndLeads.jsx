import React, { useState } from 'react';

export default function ClientConnectionsAndLeads({
  currentEngineer,
  connections = [],
  leads = [],
  onAddConnection,
  onAddLead,
  showToast
}) {
  const [activeTab, setActiveTab] = useState('connections'); // 'connections' | 'leads'
  const [channelFilter, setChannelFilter] = useState('ALL');

  // Modals
  const [showConnectionModal, setShowConnectionModal] = useState(false);
  const [showLeadModal, setShowLeadModal] = useState(false);

  // New Connection Form State
  const [newConn, setNewConn] = useState({
    clientName: '',
    clientTitle: '',
    company: '',
    city: 'Austin, TX',
    channel: 'LinkedIn InMail',
    targetService: 'Custom Web & Mobile App',
    status: 'Connected',
    notes: ''
  });

  // New Lead Form State
  const [newLead, setNewLead] = useState({
    company: '',
    contactPerson: '',
    role: 'Managing Director',
    city: 'Austin, TX',
    industry: 'Healthcare & Clinics',
    targetService: 'Custom Web & Mobile App',
    value: '$3,500',
    emailOrProfile: '',
    intentLevel: 'High',
    notes: ''
  });

  // Filter connections for current engineer or all if team view
  const myConnections = connections.filter(
    (c) =>
      c.engineerId === currentEngineer.id ||
      c.engineerName === currentEngineer.name ||
      c.engineerName?.includes(currentEngineer.name.split(' ')[0])
  );

  const filteredConnections = myConnections.filter((c) => {
    if (channelFilter === 'ALL') return true;
    return c.channel.toLowerCase().includes(channelFilter.toLowerCase());
  });

  // Filter leads for current engineer
  const myLeads = leads.filter(
    (l) =>
      l.assignedEmail === currentEngineer.email ||
      l.assignedTo === currentEngineer.name ||
      l.assignedTo?.includes(currentEngineer.name.split(' ')[0])
  );

  // Calculations
  const totalLeadsToday = myLeads.length || currentEngineer.todayLeads || 4;
  const totalConnectionsToday = myConnections.length || currentEngineer.todayConnections || 6;
  const positiveRepliesToday = myConnections.filter((c) => c.status === 'Replied' || c.status === 'Meeting Booked').length || 2;
  const meetingsBookedToday = myConnections.filter((c) => c.status === 'Meeting Booked').length || 1;

  const handleCreateConnection = (e) => {
    e.preventDefault();
    if (!newConn.clientName.trim() || !newConn.company.trim()) {
      if (showToast) showToast('Please enter both client name and company', 'error');
      return;
    }

    const created = {
      id: `conn-${Date.now()}`,
      clientName: newConn.clientName,
      clientTitle: newConn.clientTitle || 'Decision Maker',
      company: newConn.company,
      city: newConn.city,
      channel: newConn.channel,
      targetService: newConn.targetService,
      status: newConn.status,
      connectedAt: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      engineerName: currentEngineer.name,
      engineerId: currentEngineer.id,
      notes: newConn.notes || 'Client connection recorded via Growth Portal.'
    };

    if (onAddConnection) onAddConnection(created);
    setShowConnectionModal(false);
    setNewConn({
      clientName: '',
      clientTitle: '',
      company: '',
      city: 'Austin, TX',
      channel: 'LinkedIn InMail',
      targetService: 'Custom Web & Mobile App',
      status: 'Connected',
      notes: ''
    });
    if (showToast) showToast('Client connection logged successfully!', 'success');
  };

  const handleCreateLead = (e) => {
    e.preventDefault();
    if (!newLead.company.trim() || !newLead.contactPerson.trim()) {
      if (showToast) showToast('Please enter company and contact person', 'error');
      return;
    }

    const created = {
      id: `lead-sourced-${Date.now()}`,
      name: newLead.contactPerson,
      company: newLead.company,
      city: newLead.city,
      industry: newLead.industry,
      targetService: newLead.targetService,
      value: newLead.value,
      status: 'Sourced',
      assignedTo: currentEngineer.name,
      assignedEmail: currentEngineer.email,
      createdAt: new Date().toISOString().slice(0, 10),
      notes: newLead.notes || `Discovered lead in ${newLead.city}.`
    };

    if (onAddLead) onAddLead(created);
    setShowLeadModal(false);
    setNewLead({
      company: '',
      contactPerson: '',
      role: 'Managing Director',
      city: 'Austin, TX',
      industry: 'Healthcare & Clinics',
      targetService: 'Custom Web & Mobile App',
      value: '$3,500',
      emailOrProfile: '',
      intentLevel: 'High',
      notes: ''
    });
    if (showToast) showToast('New prospective lead logged successfully!', 'success');
  };

  const getChannelBadge = (channel) => {
    if (channel.includes('LinkedIn')) {
      return { bg: 'bg-blue-50 text-blue-700 border-blue-200', icon: 'fa-brands fa-linkedin text-blue-600' };
    }
    if (channel.includes('Email')) {
      return { bg: 'bg-purple-50 text-purple-700 border-purple-200', icon: 'fa-solid fa-envelope text-purple-600' };
    }
    if (channel.includes('Upwork') || channel.includes('Freelancer')) {
      return { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: 'fa-solid fa-briefcase text-emerald-600' };
    }
    return { bg: 'bg-cyan-50 text-cyan-700 border-cyan-200', icon: 'fa-solid fa-globe text-cyan-600' };
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Meeting Booked':
        return 'bg-emerald-50 text-emerald-700 border-emerald-300';
      case 'Replied':
        return 'bg-cyan-50 text-cyan-800 border-cyan-300';
      case 'Proposal Sent':
        return 'bg-purple-50 text-purple-700 border-purple-300';
      case 'Connected':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-8 animate-fade-in font-sans">
      {/* Header Banner */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#00A3C4] text-white flex items-center gap-1.5 shadow-2xs">
              <i className="fa-solid fa-bullseye text-[#0a192f]"></i>
              50% B2B Growth & Lead Gen
            </span>
            <span className="text-xs text-slate-400">·</span>
            <span className="text-xs font-bold text-slate-500">Afternoon Shift: 01:45 PM &ndash; 04:30 PM</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Client Connections & Lead Generation
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl font-medium">
            Track how custom software clients connected with you today, log high-intent leads found, and record positive discovery replies. (No cold calling, 100% digital B2B outreach).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setShowConnectionModal(true)}
            className="px-5 py-3 bg-[#0a192f] hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-xs hover:shadow-md transition active:scale-95 flex items-center gap-2 cursor-pointer"
          >
            <i className="fa-solid fa-handshake text-[#00A3C4]"></i>
            <span>+ Log Client Connected Today</span>
          </button>
          <button
            onClick={() => setShowLeadModal(true)}
            className="px-4 py-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 rounded-xl text-xs font-bold shadow-2xs transition active:scale-95 flex items-center gap-2 cursor-pointer"
          >
            <i className="fa-solid fa-user-plus text-cyan-600"></i>
            <span>+ Add Lead Found</span>
          </button>
        </div>
      </div>

      {/* 4 Quick Stat Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center justify-between">
            <span>Leads Found Today</span>
            <i className="fa-solid fa-magnifying-glass text-cyan-600"></i>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 font-mono">{totalLeadsToday}</div>
          <div className="text-[11px] text-cyan-700 font-semibold mt-1">Target: 3+ Sourced</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center justify-between">
            <span>Clients Connected Today</span>
            <i className="fa-solid fa-handshake text-blue-600"></i>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 font-mono">{totalConnectionsToday}</div>
          <div className="text-[11px] text-blue-700 font-semibold mt-1">Via InMail, Email, Upwork</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center justify-between">
            <span>Positive Replies</span>
            <i className="fa-solid fa-comment-dots text-emerald-600"></i>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 font-mono">{positiveRepliesToday}</div>
          <div className="text-[11px] text-emerald-700 font-semibold mt-1">Interested in Custom Pitch</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center justify-between">
            <span>Meetings Booked</span>
            <i className="fa-solid fa-calendar-check text-purple-600"></i>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 font-mono">{meetingsBookedToday}</div>
          <div className="text-[11px] text-purple-700 font-semibold mt-1">Zoom Demo Scheduled</div>
        </div>
      </div>

      {/* Tab Switcher & Channel Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('connections')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              activeTab === 'connections'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <i className="fa-solid fa-handshake text-cyan-400"></i>
            <span>How Clients Connected Today ({myConnections.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('leads')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              activeTab === 'leads'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <i className="fa-solid fa-address-book text-cyan-400"></i>
            <span>Leads Found Directory ({myLeads.length})</span>
          </button>
        </div>

        {activeTab === 'connections' && (
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 overflow-x-auto">
            <span className="text-[10px] uppercase font-bold text-slate-400">Filter Channel:</span>
            {['ALL', 'LinkedIn', 'Email', 'Upwork'].map((ch) => (
              <button
                key={ch}
                onClick={() => setChannelFilter(ch)}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer text-xs ${
                  channelFilter === ch
                    ? 'bg-cyan-50 text-cyan-800 border border-cyan-300 font-bold'
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                {ch}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Section 1: How Clients Connected Today (Live Feed) */}
      {activeTab === 'connections' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            {filteredConnections.map((conn) => {
              const chBadge = getChannelBadge(conn.channel);
              return (
                <div
                  key={conn.id}
                  className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition flex flex-col md:flex-row md:items-center justify-between gap-5"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border flex items-center gap-1.5 ${chBadge.bg}`}>
                        <i className={chBadge.icon}></i>
                        <span>{conn.channel}</span>
                      </span>

                      <span className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border ${getStatusBadge(conn.status)}`}>
                        {conn.status}
                      </span>

                      <span className="text-xs text-slate-400 font-mono">
                        <i className="fa-regular fa-clock mr-1"></i>
                        {conn.connectedAt}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-base font-black text-slate-900 flex items-center gap-2">
                        <span>{conn.clientName}</span>
                        {conn.clientTitle && (
                          <span className="text-xs font-semibold text-slate-500">
                            ({conn.clientTitle})
                          </span>
                        )}
                      </h4>
                      <p className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mt-0.5">
                        <i className="fa-solid fa-building text-slate-400"></i>
                        <span>{conn.company}</span>
                        <span className="text-slate-300">·</span>
                        <span className="text-slate-500 font-normal">{conn.city}</span>
                      </p>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/60 text-xs">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-0.5">
                        Pitch / Custom Software Offer
                      </div>
                      <div className="font-semibold text-cyan-800">{conn.targetService}</div>
                      {conn.notes && (
                        <div className="text-slate-600 mt-1 italic font-medium">"{conn.notes}"</div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-row md:flex-col items-center md:items-end justify-between border-t md:border-t-0 pt-3 md:pt-0 border-slate-100 gap-2 shrink-0">
                    <span className="text-xs text-slate-500">
                      Logged by: <strong className="text-slate-800">{conn.engineerName.split(' ')[0]}</strong>
                    </span>
                    <button
                      onClick={() => {
                        if (showToast) showToast(`Follow-up email reminder set for ${conn.clientName}`, 'info');
                      }}
                      className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <i className="fa-regular fa-calendar-plus text-cyan-600"></i>
                      <span>Follow-up</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredConnections.length === 0 && (
            <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center">
              <i className="fa-solid fa-handshake-angle text-4xl text-slate-300 mb-3"></i>
              <h4 className="text-base font-bold text-slate-800">No client connections recorded yet today</h4>
              <p className="text-xs text-slate-500 mt-1">
                Click "+ Log Client Connected Today" to record outreach responses, LinkedIn InMails, or Upwork proposals.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Section 2: Leads Found Directory */}
      {activeTab === 'leads' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <i className="fa-solid fa-address-book text-cyan-600"></i>
              B2B Leads Discovered Today
            </h3>
            <span className="text-xs font-bold text-slate-500">
              Total Sourced: {myLeads.length}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200/70 text-slate-600 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Company & Location</th>
                  <th className="py-3 px-4">Contact Person</th>
                  <th className="py-3 px-4">Industry</th>
                  <th className="py-3 px-4">Custom Service Pitch</th>
                  <th className="py-3 px-4">Est. Deal Value</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {myLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{lead.company}</div>
                      <div className="text-[11px] text-slate-500">{lead.city}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800">{lead.name}</div>
                      <div className="text-[11px] text-slate-400">Decision Maker</div>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-600">{lead.industry}</td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-cyan-800 bg-cyan-50 px-2 py-0.5 rounded-md border border-cyan-200">
                        {lead.targetService}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">{lead.value}</td>
                    <td className="py-3.5 px-4">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStatusBadge(lead.status)}`}>
                        {lead.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Log Client Connected Today */}
      {showConnectionModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl p-6 sm:p-8 animate-scale-up">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <i className="fa-solid fa-handshake text-[#00A3C4]"></i>
                Log Client Connected Today
              </h3>
              <button
                onClick={() => setShowConnectionModal(false)}
                className="w-8 h-8 rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateConnection} className="mt-5 space-y-4 text-xs font-semibold text-slate-700">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Client Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. Marcus Vance"
                    value={newConn.clientName}
                    onChange={(e) => setNewConn({ ...newConn, clientName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-cyan-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Client Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Managing Partner / CTO"
                    value={newConn.clientTitle}
                    onChange={(e) => setNewConn({ ...newConn, clientTitle: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-cyan-500 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Company Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Austin Premier Orthopedics"
                    value={newConn.company}
                    onChange={(e) => setNewConn({ ...newConn, company: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-cyan-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Target City / State</label>
                  <input
                    type="text"
                    placeholder="e.g. Austin, TX"
                    value={newConn.city}
                    onChange={(e) => setNewConn({ ...newConn, city: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-cyan-500 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Outreach Channel *</label>
                  <select
                    value={newConn.channel}
                    onChange={(e) => setNewConn({ ...newConn, channel: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-cyan-500 font-medium"
                  >
                    <option value="LinkedIn InMail">LinkedIn InMail</option>
                    <option value="Personalized Cold Email (BlastBee)">Personalized Cold Email (BlastBee)</option>
                    <option value="Upwork Custom Proposal">Upwork Custom Proposal</option>
                    <option value="Freelancer.com Bid">Freelancer.com Bid</option>
                    <option value="Direct Website Lead Form">Direct Website Lead Form</option>
                    <option value="WhatsApp Business Chat">WhatsApp Business Chat</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 mb-1">Connection Status</label>
                  <select
                    value={newConn.status}
                    onChange={(e) => setNewConn({ ...newConn, status: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-cyan-500 font-medium"
                  >
                    <option value="Connected">Connected / Accepted</option>
                    <option value="Replied">Replied (Positive)</option>
                    <option value="Meeting Booked">Meeting Booked</option>
                    <option value="Proposal Sent">Proposal Sent</option>
                    <option value="Message Sent">Message Sent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Custom Software Solution Pitched *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Custom HIPAA Patient Registration & Mobile Booking App"
                  value={newConn.targetService}
                  onChange={(e) => setNewConn({ ...newConn, targetService: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-cyan-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Connection Notes & Client Requirements</label>
                <textarea
                  rows="3"
                  placeholder="What did the client say? What are their key software pain points?"
                  value={newConn.notes}
                  onChange={(e) => setNewConn({ ...newConn, notes: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-cyan-500 font-medium resize-none"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowConnectionModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer shadow-xs"
                >
                  Log Connection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add New Lead Found Today */}
      {showLeadModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl p-6 sm:p-8 animate-scale-up">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <i className="fa-solid fa-user-plus text-[#00A3C4]"></i>
                Add New Lead Found Today
              </h3>
              <button
                onClick={() => setShowLeadModal(false)}
                className="w-8 h-8 rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateLead} className="mt-5 space-y-4 text-xs font-semibold text-slate-700">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Company Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Hill Country Logistics"
                    value={newLead.company}
                    onChange={(e) => setNewLead({ ...newLead, company: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-cyan-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Contact Person *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sarah Jenkins"
                    value={newLead.contactPerson}
                    onChange={(e) => setNewLead({ ...newLead, contactPerson: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-cyan-500 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Target City</label>
                  <input
                    type="text"
                    placeholder="e.g. New Braunfels, TX"
                    value={newLead.city}
                    onChange={(e) => setNewLead({ ...newLead, city: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-cyan-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Industry</label>
                  <select
                    value={newLead.industry}
                    onChange={(e) => setNewLead({ ...newLead, industry: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-cyan-500 font-medium"
                  >
                    <option value="Healthcare & Clinics">Healthcare & Clinics</option>
                    <option value="Logistics & Supply Chain">Logistics & Supply Chain</option>
                    <option value="FinTech & Advisory">FinTech & Advisory</option>
                    <option value="Real Estate & Property">Real Estate & Property</option>
                    <option value="B2B SaaS">B2B SaaS</option>
                    <option value="E-Commerce & Retail">E-Commerce & Retail</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Target Software Service</label>
                  <input
                    type="text"
                    placeholder="e.g. Custom Web & Mobile App"
                    value={newLead.targetService}
                    onChange={(e) => setNewLead({ ...newLead, targetService: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-cyan-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Estimated Deal Value</label>
                  <input
                    type="text"
                    placeholder="e.g. $4,000"
                    value={newLead.value}
                    onChange={(e) => setNewLead({ ...newLead, value: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-cyan-500 font-medium font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Sourcing Notes & Source URL</label>
                <textarea
                  rows="2"
                  placeholder="Found via Google Maps / LinkedIn Sales Nav. Notes on business size..."
                  value={newLead.notes}
                  onChange={(e) => setNewLead({ ...newLead, notes: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-cyan-500 font-medium resize-none"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowLeadModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer shadow-xs"
                >
                  Save Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
