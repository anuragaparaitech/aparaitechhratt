import React, { useState, useEffect } from 'react';
import { INITIAL_PROJECTS } from './growthState';

export default function DailyWorkTracker({
  currentEngineer,
  eodReports = [],
  onAddReport,
  isGrowthTL = false,
  showToast
}) {
  const [commitLink, setCommitLink] = useState('');
  const [project, setProject] = useState(INITIAL_PROJECTS[0]);
  const [blockers, setBlockers] = useState('');
  const [morningSprintDone, setMorningSprintDone] = useState(true);

  const [leadsSourced, setLeadsSourced] = useState(4);
  const [clientsConnected, setClientsConnected] = useState(22);
  const [positiveReplies, setPositiveReplies] = useState(1);
  const [clientNotes, setClientNotes] = useState('');
  const [channelsUsed, setChannelsUsed] = useState({
    linkedin: true,
    upwork: true,
    email: true,
    inbound: false
  });

  const [now, setNow] = useState(new Date());
  const [overrideLock, setOverrideLock] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Live timer for 5:00 PM cutoff
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const currentHour = now.getHours();
  const currentMinute = now.getMinutes();
  const totalMins = currentHour * 60 + currentMinute;
  const cutoffMins = 17 * 60; // 5:00 PM = 17:00 = 1020 mins

  const isPastCutoff = totalMins >= cutoffMins && !overrideLock;

  const minsRemaining = cutoffMins - totalMins;
  const hoursLeft = Math.floor(minsRemaining / 60);
  const minsLeft = minsRemaining % 60;
  const secsLeft = 59 - now.getSeconds();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isPastCutoff) {
      if (showToast) showToast('EOD Submission locked: 5:00 PM cutoff has passed.', 'error');
      return;
    }

    if (!commitLink.trim()) {
      if (showToast) showToast('Please provide a valid GitHub Commit Link to verify your dev sprint.', 'error');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const activeChannelsList = [];
      if (channelsUsed.linkedin) activeChannelsList.push('LinkedIn');
      if (channelsUsed.upwork) activeChannelsList.push('Upwork');
      if (channelsUsed.email) activeChannelsList.push('Cold Email');
      if (channelsUsed.inbound) activeChannelsList.push('Web Inbound');

      const newReport = {
        id: `EOD-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(Math.random() * 900 + 100)}`,
        date: new Date().toISOString().slice(0, 10),
        engineerName: currentEngineer.name,
        engineerId: currentEngineer.id,
        commitLink: commitLink.trim(),
        project,
        blockers: blockers.trim() || 'No blockers reported.',
        morningSprintDone,
        leadsSourced: Number(leadsSourced),
        clientsConnected: Number(clientsConnected),
        connectionChannels: activeChannelsList,
        positiveReplies: Number(positiveReplies),
        clientNotes: clientNotes.trim() || 'Outreach executed across target LinkedIn/Upwork prospects.',
        submittedAt: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: 'Submitted',
        managerComment: 'Pending review by Team Lead Anurag Nand'
      };

      if (onAddReport) onAddReport(newReport);
      if (showToast) showToast('Dual EOD Work Report successfully submitted before 5:00 PM!', 'success');

      // Reset inputs
      setCommitLink('');
      setBlockers('');
      setClientNotes('');
      setIsSubmitting(false);
    }, 600);
  };

  // Filter existing reports for current engineer
  const myReports = eodReports.filter(
    (r) => r.engineerId === currentEngineer.id || r.engineerName === currentEngineer.name
  );

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Page Title & Cutoff Badge */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 bg-cyan-50 px-2.5 py-0.5 rounded-full border border-cyan-200">
              Daily Accountability
            </span>
            <span className="text-xs text-slate-400">·</span>
            <span className="text-xs font-semibold text-slate-500">
              Engineer: <strong className="text-slate-900">{currentEngineer.name}</strong> ({currentEngineer.id})
            </span>
            <span className="text-xs text-slate-400">·</span>
            <span className="text-xs font-bold text-slate-700">TL: Anurag Nand</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Daily Work Tracker (The 50/50 Split)
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Log your morning software engineering sprint (09:00 AM &ndash; 01:00 PM) and afternoon B2B client connections (01:45 PM &ndash; 04:30 PM).
          </p>
        </div>

        {/* 5:00 PM Countdown Clock */}
        <div className="flex items-center gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div className="w-10 h-10 rounded-lg bg-slate-900 text-white flex items-center justify-center text-sm shadow-sm">
            <i className="fa-solid fa-hourglass-half text-cyan-400"></i>
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              5:00 PM EOD Lockdown
            </div>
            {isPastCutoff ? (
              <div className="text-sm font-black text-rose-600 flex items-center gap-1.5">
                <i className="fa-solid fa-lock text-xs"></i>
                LOCKED (Past 5:00 PM)
              </div>
            ) : (
              <div className="text-sm font-black text-slate-900 font-mono">
                {hoursLeft > 0 ? `${hoursLeft}h ` : ''}{minsLeft}m {secsLeft}s left
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main 50/50 Split Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* ============================================================ */}
          {/* SECTION A: SOFTWARE DEVELOPMENT (50% Morning) */}
          {/* ============================================================ */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 hover:shadow-md transition-all">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center text-sm shadow-sm">
                  <i className="fa-solid fa-code text-cyan-400"></i>
                </div>
                <div>
                  <h2 className="text-base font-black text-slate-900">
                    Section A: Software Engineering (50%)
                  </h2>
                  <p className="text-xs text-slate-500 font-medium">Morning Sprint: 09:00 AM &ndash; 01:00 PM</p>
                </div>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                50% Weightage
              </span>
            </div>

            <div className="space-y-5">
              {/* GitHub Commit Link */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Verified GitHub Commit Link <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <i className="fa-brands fa-github text-base"></i>
                  </div>
                  <input
                    type="url"
                    required
                    value={commitLink}
                    onChange={(e) => setCommitLink(e.target.value)}
                    placeholder="https://github.com/aparaitech-org/novatax/commit/..."
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition"
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1.5">
                  Must be committed to organization feature branch before 1:00 PM.
                </p>
              </div>

              {/* Project Worked On Dropdown */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Project / Task Assigned
                </label>
                <div className="relative">
                  <select
                    value={project}
                    onChange={(e) => setProject(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition appearance-none cursor-pointer"
                  >
                    {INITIAL_PROJECTS.map((proj, idx) => (
                      <option key={idx} value={proj}>
                        {proj}
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
                    <i className="fa-solid fa-chevron-down text-xs"></i>
                  </div>
                </div>
              </div>

              {/* Morning Sprint Done Checkbox */}
              <div className="flex items-center gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200/80">
                <input
                  type="checkbox"
                  id="sprintCheckbox"
                  checked={morningSprintDone}
                  onChange={(e) => setMorningSprintDone(e.target.checked)}
                  className="w-4 h-4 text-cyan-600 rounded border-slate-300 focus:ring-cyan-500 cursor-pointer"
                />
                <label htmlFor="sprintCheckbox" className="text-xs text-slate-700 cursor-pointer select-none">
                  <strong className="font-bold text-slate-900">Sprint Protocol Compliant:</strong> Code committed and reviewed before 1:00 PM lunch transition.
                </label>
              </div>

              {/* Technical Blockers */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Technical Blockers & PR Notes
                </label>
                <textarea
                  rows={3}
                  value={blockers}
                  onChange={(e) => setBlockers(e.target.value)}
                  placeholder="Detail any API timeouts, package conflicts, or architecture questions..."
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition"
                ></textarea>
              </div>
            </div>
          </div>

          {/* ============================================================ */}
          {/* SECTION B: B2B LEAD GEN & CLIENT CONNECTIONS (50% Afternoon) */}
          {/* ============================================================ */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 hover:shadow-md transition-all">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center text-sm shadow-sm">
                  <i className="fa-solid fa-bullseye text-cyan-400"></i>
                </div>
                <div>
                  <h2 className="text-base font-black text-slate-900">
                    Section B: B2B Client Connections (50%)
                  </h2>
                  <p className="text-xs text-slate-500 font-medium">Afternoon Sprint: 01:45 PM &ndash; 04:30 PM (No Telecalling)</p>
                </div>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200">
                50% Weightage
              </span>
            </div>

            <div className="space-y-5">
              {/* Counters Grid */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-center">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Leads Found
                  </div>
                  <input
                    type="number"
                    min={0}
                    value={leadsSourced}
                    onChange={(e) => setLeadsSourced(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full text-center text-xl font-black text-slate-900 bg-transparent border-none focus:outline-none focus:ring-1 focus:ring-cyan-500 rounded-md"
                  />
                  <div className="text-[10px] text-slate-400 mt-1 font-medium">Target: 3+</div>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-center">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Connected Today
                  </div>
                  <input
                    type="number"
                    min={0}
                    value={clientsConnected}
                    onChange={(e) => setClientsConnected(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full text-center text-xl font-black text-slate-900 bg-transparent border-none focus:outline-none focus:ring-1 focus:ring-cyan-500 rounded-md"
                  />
                  <div className="text-[10px] text-slate-400 mt-1 font-medium">Target: 20+</div>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-center">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Replies Received
                  </div>
                  <input
                    type="number"
                    min={0}
                    value={positiveReplies}
                    onChange={(e) => setPositiveReplies(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full text-center text-xl font-black text-emerald-600 bg-transparent border-none focus:outline-none focus:ring-1 focus:ring-emerald-500 rounded-md"
                  />
                  <div className="text-[10px] text-slate-400 mt-1 font-medium">Target: 1+</div>
                </div>
              </div>

              {/* Outreach Platforms Used */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80">
                <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Channels Verified Today:
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <label className="flex items-center gap-2 p-2 bg-white rounded-lg border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={channelsUsed.linkedin}
                      onChange={(e) => setChannelsUsed({ ...channelsUsed, linkedin: e.target.checked })}
                      className="rounded text-cyan-600"
                    />
                    <span className="font-semibold text-slate-700 flex items-center gap-1">
                      <i className="fa-brands fa-linkedin text-blue-600"></i> LinkedIn (CTO outreach)
                    </span>
                  </label>
                  <label className="flex items-center gap-2 p-2 bg-white rounded-lg border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={channelsUsed.upwork}
                      onChange={(e) => setChannelsUsed({ ...channelsUsed, upwork: e.target.checked })}
                      className="rounded text-cyan-600"
                    />
                    <span className="font-semibold text-slate-700 flex items-center gap-1">
                      <i className="fa-brands fa-upwork text-emerald-600"></i> Upwork Proposals
                    </span>
                  </label>
                  <label className="flex items-center gap-2 p-2 bg-white rounded-lg border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={channelsUsed.email}
                      onChange={(e) => setChannelsUsed({ ...channelsUsed, email: e.target.checked })}
                      className="rounded text-cyan-600"
                    />
                    <span className="font-semibold text-slate-700 flex items-center gap-1">
                      <i className="fa-solid fa-envelope text-rose-500"></i> BlastBee Cold Email
                    </span>
                  </label>
                  <label className="flex items-center gap-2 p-2 bg-white rounded-lg border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={channelsUsed.inbound}
                      onChange={(e) => setChannelsUsed({ ...channelsUsed, inbound: e.target.checked })}
                      className="rounded text-cyan-600"
                    />
                    <span className="font-semibold text-slate-700 flex items-center gap-1">
                      <i className="fa-solid fa-globe text-cyan-600"></i> Inbound / Demo
                    </span>
                  </label>
                </div>
              </div>

              {/* Client Notes & Requirements */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Client Technical Requirements, Leads Found & Deal Notes
                </label>
                <textarea
                  rows={3}
                  value={clientNotes}
                  onChange={(e) => setClientNotes(e.target.value)}
                  placeholder="e.g. Connected with Hill Country Freight (Director of Ops) & CloudForge Labs (CTO). Austin Orthopedics requested custom patient intake quote."
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition"
                ></textarea>
                <p className="text-[11px] text-slate-400 mt-1">
                  *Notice: Cold calling & telemarketing lists are disabled. Focus exclusively on digital custom software B2B client connections.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Button Bar */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-slate-600 flex items-center gap-2">
            <i className="fa-solid fa-shield-halved text-cyan-600 text-base"></i>
            <span>
              By submitting, you certify that all GitHub commits and client connection numbers are authentic. Reviewed daily by Team Lead Anurag Nand.
            </span>
          </div>

          <div className="flex items-center gap-4 w-full sm:w-auto">
            {/* Manager Override Toggle for testing (Only for TL Anurag/Admin) */}
            {isGrowthTL && (
              <label className="flex items-center gap-2 text-[11px] text-purple-700 font-bold cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={overrideLock}
                  onChange={(e) => setOverrideLock(e.target.checked)}
                  className="w-3.5 h-3.5 text-purple-600 rounded border-slate-300"
                />
                TL Override Lock
              </label>
            )}

            <button
              type="submit"
              disabled={isPastCutoff || isSubmitting}
              className={`px-8 py-3.5 rounded-xl text-sm font-bold tracking-wide transition-all shadow-md flex items-center justify-center gap-2.5 cursor-pointer ${
                isPastCutoff
                  ? 'bg-slate-300 text-slate-500 cursor-not-allowed shadow-none'
                  : 'bg-slate-900 hover:bg-slate-800 text-white hover:shadow-lg active:scale-95'
              }`}
            >
              {isSubmitting ? (
                <>
                  <i className="fa-solid fa-circle-notch fa-spin"></i>
                  Submitting Report...
                </>
              ) : isPastCutoff ? (
                <>
                  <i className="fa-solid fa-lock"></i>
                  Submissions Locked at 5:00 PM
                </>
              ) : (
                <>
                  <i className="fa-solid fa-paper-plane text-cyan-400"></i>
                  Submit Dual EOD Report
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Historical Submitted Reports */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-100">
          <div>
            <h3 className="text-base font-black text-slate-900 tracking-tight">
              Submitted EOD Reports History
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Review recent verified EOD submissions and Team Lead feedback.
            </p>
          </div>
          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
            {myReports.length} Total Submissions
          </span>
        </div>

        {myReports.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-sm">
            No previous reports recorded for {currentEngineer.name}. Submit your first report above!
          </div>
        ) : (
          <div className="space-y-4">
            {myReports.map((report) => (
              <div
                key={report.id}
                className="p-5 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-slate-300 transition-all space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200/60">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-slate-900 font-mono">
                      {report.id}
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="text-xs font-medium text-slate-500">
                      {report.date} at {report.submittedAt}
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="text-xs font-bold text-slate-700">
                      {report.project}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                        report.status === 'Approved'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {report.status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                      GitHub Verified Commit:
                    </span>
                    <div className="mt-1">
                      <a
                        href={report.commitLink}
                        target="_blank"
                        rel="noreferrer"
                        className="text-cyan-700 font-mono font-medium hover:underline break-all flex items-center gap-1.5"
                      >
                        <i className="fa-brands fa-github text-slate-700"></i>
                        <span>{report.commitLink}</span>
                      </a>
                    </div>
                    {report.blockers && report.blockers !== 'None' && (
                      <div className="mt-2 text-slate-500">
                        <strong>Blockers:</strong> {report.blockers}
                      </div>
                    )}
                  </div>

                  <div>
                    <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                      B2B Client Connections & Sourced Leads:
                    </span>
                    <div className="mt-1 flex items-center gap-3 text-slate-700 font-medium">
                      <span>Leads Found: <strong className="font-black text-slate-900">{report.leadsSourced}</strong></span>
                      <span>·</span>
                      <span>Clients Connected: <strong className="font-black text-slate-900">{report.clientsConnected || report.outreachSent}</strong></span>
                      <span>·</span>
                      <span>Replies: <strong className="font-black text-emerald-600">{report.positiveReplies}</strong></span>
                    </div>
                    <div className="mt-1 text-slate-600 italic">
                      "{report.clientNotes}"
                    </div>
                  </div>
                </div>

                {report.managerComment && (
                  <div className="pt-2 text-xs bg-purple-50/60 p-3 rounded-lg border border-purple-100 text-purple-900 flex items-start gap-2">
                    <i className="fa-solid fa-comment-dots text-purple-600 mt-0.5"></i>
                    <div>
                      <strong className="font-bold">Team Lead Review:</strong> {report.managerComment}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
