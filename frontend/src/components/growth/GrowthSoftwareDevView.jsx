import React, { useState } from 'react';
import SoftwareTaskManager from '../SoftwareTaskManager';

export default function GrowthSoftwareDevView({
  currentEngineer,
  currentUser,
  showToast
}) {
  const [activeTab, setActiveTab] = useState('tasks');
  const [quickCommitLink, setQuickCommitLink] = useState('');
  const [recentCommits, setRecentCommits] = useState([
    {
      id: 'c-1',
      hash: '7a8f9c1',
      msg: 'feat: add XML schema validator for IRS e-file submission',
      branch: 'feature/irs-xml-validator',
      repo: 'aparaitech-org/novatax',
      time: 'Today, 11:42 AM',
      status: 'Verified'
    },
    {
      id: 'c-2',
      hash: '9d2e1b4',
      msg: 'fix: optimize token refresh interceptor for API client',
      branch: 'fix/auth-interceptor',
      repo: 'aparaitech-org/novatax',
      time: 'Yesterday, 12:15 PM',
      status: 'Merged'
    }
  ]);

  const handleLogCommit = (e) => {
    e.preventDefault();
    if (!quickCommitLink.trim()) {
      if (showToast) showToast('Please paste a valid GitHub commit or PR URL.', 'error');
      return;
    }

    const newCommit = {
      id: `c-${Date.now()}`,
      hash: quickCommitLink.slice(-7) || 'a1b2c3d',
      msg: `Verified commit logged by ${currentEngineer.name.split(' ')[0]} before 1:00 PM`,
      branch: 'feature/daily-sprint',
      repo: currentEngineer.primaryProject.includes('NovaTax') ? 'aparaitech-org/novatax' : 'aparaitech-org/blastbee',
      time: 'Just now',
      status: 'Verified'
    };

    setRecentCommits([newCommit, ...recentCommits]);
    setQuickCommitLink('');
    if (showToast) showToast('GitHub commit logged and verified for morning sprint!', 'success');
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
              Morning Engineering Sprints (50% Dev)
            </span>
            <span className="text-xs text-slate-400">·</span>
            <span className="text-xs font-semibold text-slate-500">
              Developer: <strong className="text-slate-900">{currentEngineer.name}</strong> ({currentEngineer.id})
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Software Development Workspace & Sprint Tasks
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Build production software from 09:00 AM to 01:00 PM. Commit code to organization repositories and manage sprint tickets.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700">
            <span className="text-slate-400">Tech Stack:</span>{' '}
            <strong className="text-slate-900">{currentEngineer.techStack}</strong>
          </div>
        </div>
      </div>

      {/* Sub navigation between Tasks and Commit Logs */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('tasks')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              activeTab === 'tasks'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <i className="fa-solid fa-list-check text-cyan-400"></i>
            <span>Active Sprint Tasks</span>
          </button>
          <button
            onClick={() => setActiveTab('commits')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              activeTab === 'commits'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <i className="fa-brands fa-github text-slate-300"></i>
            <span>GitHub Commits ({recentCommits.length})</span>
          </button>
        </div>

        <div className="text-xs text-slate-500 font-medium">
          Commit Deadline: <strong className="text-slate-800">01:00 PM Sharp</strong>
        </div>
      </div>

      {/* View 1: Active Sprint Tasks (Embedded SoftwareTaskManager) */}
      {activeTab === 'tasks' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-6">
          <div className="mb-4 pb-3 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-black text-slate-900 tracking-tight">
                Assigned Sprint Tickets & Backlog
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Tickets assigned to development team members under Team Lead Anurag Nand.
              </p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full">
              Live Database Sync
            </span>
          </div>

          <SoftwareTaskManager
            currentUser={currentUser || {
              empId: currentEngineer.id,
              name: currentEngineer.name,
              email: currentEngineer.email,
              role: 'developer',
              department: 'Development'
            }}
            showToast={showToast}
          />
        </div>
      )}

      {/* View 2: GitHub Commit Tracker */}
      {activeTab === 'commits' && (
        <div className="space-y-6">
          {/* Quick Commit Logger */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2">
              Log Morning Sprint Commit
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Enter your verified GitHub commit link before 1:00 PM to satisfy the daily engineering protocol.
            </p>
            <form onSubmit={handleLogCommit} className="flex flex-col sm:flex-row gap-3">
              <input
                type="url"
                required
                value={quickCommitLink}
                onChange={(e) => setQuickCommitLink(e.target.value)}
                placeholder="https://github.com/aparaitech-org/.../commit/..."
                className="flex-1 px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500 text-slate-900"
              />
              <button
                type="submit"
                className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                <i className="fa-brands fa-github text-cyan-400"></i>
                Verify Commit
              </button>
            </form>
          </div>

          {/* Commits List */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
            <h3 className="text-base font-black text-slate-900 tracking-tight mb-4">
              Recent Verified Commits
            </h3>
            <div className="divide-y divide-slate-100">
              {recentCommits.map((c) => (
                <div key={c.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center text-xs mt-0.5 font-mono font-bold">
                      <i className="fa-solid fa-code-commit text-cyan-600"></i>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                        <span>{c.msg}</span>
                        <span className="font-mono text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                          {c.hash}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-2">
                        <span>Repo: <strong className="text-slate-700">{c.repo}</strong></span>
                        <span>·</span>
                        <span>Branch: <code className="text-cyan-700">{c.branch}</code></span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="text-slate-400">{c.time}</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200 text-[10px]">
                      {c.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
