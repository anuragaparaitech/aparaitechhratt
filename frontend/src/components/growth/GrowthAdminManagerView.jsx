import React, { useState } from 'react';
import { GROWTH_ENGINEERS } from './growthState';

export default function GrowthAdminManagerView({
  engineers = GROWTH_ENGINEERS,
  eodReports = [],
  onApproveReport,
  onDistributeLeads,
  showToast
}) {
  const [selectedCity, setSelectedCity] = useState('New Braunfels, Texas');
  const [selectedIndustry, setSelectedIndustry] = useState('Healthcare & Medical Clinics');
  const [selectedEngineerId, setSelectedEngineerId] = useState(engineers[0]?.id || 'AP7096');
  const [batchCount, setBatchCount] = useState(10);
  const [isDistributing, setIsDistributing] = useState(false);

  // Manager comment state by report ID
  const [commentInputs, setCommentInputs] = useState({});

  const handleCommentChange = (reportId, text) => {
    setCommentInputs((prev) => ({ ...prev, [reportId]: text }));
  };

  const handleReviewAction = (reportId, newStatus) => {
    const comment = commentInputs[reportId] || (newStatus === 'Approved' ? 'Verified by Manager' : 'Requires revision');
    if (onApproveReport) {
      onApproveReport(reportId, newStatus, comment);
    }
    if (showToast) showToast(`Report marked as "${newStatus}" with feedback saved.`, 'success');
  };

  const handleDistribute = (e) => {
    e.preventDefault();
    setIsDistributing(true);

    const targetEmp = engineers.find((eng) => eng.id === selectedEngineerId);
    setTimeout(() => {
      if (onDistributeLeads) {
        onDistributeLeads({
          engineerId: selectedEngineerId,
          engineerName: targetEmp?.name || 'Assigned Engineer',
          city: selectedCity,
          industry: selectedIndustry,
          count: Number(batchCount)
        });
      }
      if (showToast)
        showToast(
          `Successfully allocated ${batchCount} leads in "${selectedCity}" (${selectedIndustry}) to ${targetEmp?.name.split(' ')[0]}!`,
          'success'
        );
      setIsDistributing(false);
    }, 500);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Page Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200">
              👑 Team Lead Command Desk
            </span>
            <span className="text-xs text-slate-400">·</span>
            <span className="text-xs font-bold text-slate-800">TL: Anurag Nand</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Growth Engineering Team Management (TL Oversight)
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Oversee weekly code commits, B2B deal volume for Ashvini, Shraddha, Dnyaneshwari, and Shital, approve daily 50/50 reports, and distribute US market territories.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-2 shadow-sm">
            <i className="fa-solid fa-users-gear text-cyan-400"></i>
            <span>{engineers.length} Active Growth Engineers</span>
          </span>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 1. Team Overview Matrix */}
      {/* ============================================================ */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 hover:shadow-md transition">
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-100">
          <div>
            <h2 className="text-base font-black text-slate-900 tracking-tight">
              Growth Engineers Performance & PIP Audit
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Weekly GitHub code deliverables, lead pipeline volume, and corporate PIP standing.
            </p>
          </div>
          <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
            Week 44 Audit Cycle
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-900 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Growth Engineer</th>
                <th className="py-3 px-3">Primary Product</th>
                <th className="py-3 px-3 text-center">Weekly Commits</th>
                <th className="py-3 px-3 text-center">Leads Sourced</th>
                <th className="py-3 px-3 text-center">Outreach Vol</th>
                <th className="py-3 px-3 text-right">Revenue (MTD)</th>
                <th className="py-3 px-4 text-center">PIP Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {engineers.map((eng) => (
                <tr key={eng.id} className="hover:bg-slate-50/60 transition">
                  {/* Name & ID */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center">
                        {eng.name
                          .split(' ')
                          .map((n) => n[0])
                          .slice(0, 2)
                          .join('')}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900">{eng.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{eng.id}</div>
                      </div>
                    </div>
                  </td>

                  {/* Primary Project */}
                  <td className="py-3.5 px-3">
                    <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200">
                      {eng.primaryProject.split('(')[0]}
                    </span>
                  </td>

                  {/* Weekly Commits */}
                  <td className="py-3.5 px-3 text-center">
                    <span className="font-bold text-slate-900 font-mono text-xs">
                      {eng.todayCommits * 5} commits
                    </span>
                  </td>

                  {/* Leads Sourced */}
                  <td className="py-3.5 px-3 text-center">
                    <span className="font-bold text-cyan-700 font-mono text-xs">
                      {eng.todayLeads * 5} leads
                    </span>
                  </td>

                  {/* Outreach Vol */}
                  <td className="py-3.5 px-3 text-center">
                    <span className="font-bold text-slate-800 font-mono text-xs">
                      {eng.todayOutreach * 5} sent
                    </span>
                  </td>

                  {/* Revenue Closed */}
                  <td className="py-3.5 px-3 text-right font-mono font-bold text-emerald-600">
                    ₹{eng.currentMonthRevenue.toLocaleString()}
                  </td>

                  {/* PIP Status */}
                  <td className="py-3.5 px-4 text-center">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                        eng.pipStatus === 'Safe'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          eng.pipStatus === 'Safe' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'
                        }`}
                      ></span>
                      {eng.pipStatus} ({eng.pipScore}%)
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 2. Side-by-Side: Lead Distribution Tool & EOD Approval Desk */}
      {/* ============================================================ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (1 Col): Territory & Lead Distribution Tool */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 hover:shadow-md transition">
          <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center text-sm shadow-sm">
              <i className="fa-solid fa-map-location-dot text-cyan-400"></i>
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 tracking-tight">
                Target Territory & Industry Allocator
              </h3>
              <p className="text-xs text-slate-500 font-medium">Assign specific markets to engineers</p>
            </div>
          </div>

          <form onSubmit={handleDistribute} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Assign to Growth Engineer
              </label>
              <select
                value={selectedEngineerId}
                onChange={(e) => setSelectedEngineerId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500 cursor-pointer font-medium"
              >
                {engineers.map((eng) => (
                  <option key={eng.id} value={eng.id}>
                    {eng.name} ({eng.id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Target City / Territory
              </label>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500 cursor-pointer font-medium"
              >
                <option value="New Braunfels, Texas">New Braunfels, Texas (Local Biz / Medical)</option>
                <option value="Austin, Texas">Austin, Texas (High Growth Tech & Clinics)</option>
                <option value="Dallas-Fort Worth, TX">Dallas-Fort Worth, TX (Logistics & Retail)</option>
                <option value="San Antonio, TX">San Antonio, TX (Dentists & Real Estate)</option>
                <option value="Pune, Maharashtra">Pune, Maharashtra (SaaS MVPs & Clinics)</option>
                <option value="Bengaluru, Karnataka">Bengaluru, Karnataka (AI & Web Startups)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Target Vertical / Industry
              </label>
              <select
                value={selectedIndustry}
                onChange={(e) => setSelectedIndustry(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500 cursor-pointer font-medium"
              >
                <option value="Healthcare & Medical Clinics">Doctors, Dentists & Clinics (Need EHR & Web Portals)</option>
                <option value="Retail & E-Commerce">Local Retailers (Need Online Stores & Invoicing)</option>
                <option value="Real Estate & Brokers">Real Estate Brokers (Need Custom CRM & Listings)</option>
                <option value="Logistics & Fleet Transport">Logistics & Fleet Dispatchers</option>
                <option value="B2B SaaS Startups">B2B SaaS Startups (Need React/Node Dev Sprints)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Batch Allocation Size
              </label>
              <input
                type="number"
                min={5}
                max={50}
                value={batchCount}
                onChange={(e) => setBatchCount(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500 font-medium"
              />
              <p className="text-[11px] text-slate-400 mt-1">Recommended daily quota: 10 leads/batch</p>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isDistributing}
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                {isDistributing ? (
                  <>
                    <i className="fa-solid fa-circle-notch fa-spin"></i>
                    Allocating Leads...
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-share-nodes text-cyan-400"></i>
                    Dispatch Territory Leads
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Right Column (2 Cols): EOD Approval & Review Desk */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 hover:shadow-md transition">
          <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center text-sm shadow-sm">
                <i className="fa-solid fa-clipboard-check text-cyan-400"></i>
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900 tracking-tight">
                  Dual EOD Report Approval & Feedback Desk
                </h3>
                <p className="text-xs text-slate-500 font-medium">Review and sign off on submitted daily work</p>
              </div>
            </div>
            <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
              {eodReports.length} Reports Logged
            </span>
          </div>

          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
            {eodReports.map((rep) => (
              <div
                key={rep.id}
                className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-slate-50 transition space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">{rep.engineerName}</span>
                    <span className="text-xs text-slate-400">·</span>
                    <span className="text-xs text-slate-600 font-mono">{rep.submittedAt}</span>
                    <span className="text-xs text-slate-400">·</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white text-slate-700 border border-slate-200">
                      {rep.project.split('(')[0]}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      rep.status === 'Approved'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        rep.status === 'Approved' ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                    ></span>
                    {rep.status}
                  </span>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-600">
                  <div>
                    <strong className="text-slate-800">GitHub Proof:</strong>{' '}
                    <a
                      href={rep.commitLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cyan-600 hover:text-cyan-700 font-mono underline"
                    >
                      {rep.commitLink}
                    </a>
                    <div className="mt-1 text-slate-500">
                      <strong className="text-slate-700">Blockers:</strong> {rep.blockers}
                    </div>
                  </div>
                  <div>
                    <strong className="text-slate-800">Commercial Metrics:</strong>
                    <div className="mt-0.5">
                      Sourced: {rep.leadsSourced} | Outreach Sent: {rep.outreachSent} | Positive Replies: {rep.positiveReplies}
                    </div>
                    {rep.clientNotes && (
                      <div className="mt-1 text-slate-500">
                        <strong className="text-slate-700">Notes:</strong> {rep.clientNotes}
                      </div>
                    )}
                  </div>
                </div>

                {/* Manager Comment & Action */}
                <div className="pt-2 border-t border-slate-200/60 flex flex-col sm:flex-row items-center gap-2">
                  <input
                    type="text"
                    value={commentInputs[rep.id] ?? (rep.managerComment || '')}
                    onChange={(e) => handleCommentChange(rep.id, e.target.value)}
                    placeholder="Enter manager feedback or coaching note..."
                    className="w-full text-xs px-3 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  />
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleReviewAction(rep.id, 'Approved')}
                      className="px-3 py-1.5 text-xs font-bold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition flex items-center gap-1 cursor-pointer"
                    >
                      <i className="fa-solid fa-check text-[10px]"></i>
                      Approve
                    </button>
                    <button
                      onClick={() => handleReviewAction(rep.id, 'Needs Revision')}
                      className="px-3 py-1.5 text-xs font-bold rounded-lg bg-amber-600 hover:bg-amber-700 text-white transition flex items-center gap-1 cursor-pointer"
                    >
                      <i className="fa-solid fa-flag text-[10px]"></i>
                      Flag
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
