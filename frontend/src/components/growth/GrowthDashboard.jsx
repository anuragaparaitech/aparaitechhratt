import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import ScheduleAndRulesPanel from './ScheduleAndRulesPanel';

export default function GrowthDashboard({
  currentEngineer,
  onNavigateTab,
  eodReports = [],
  leads = []
}) {
  const chartCanvasRef = useRef(null);
  const chartInstanceRef = useRef(null);

  // Greeting based on current hour
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const todayCommits = currentEngineer.todayCommits ?? 1;
  const todayLeads = currentEngineer.todayLeads ?? 4;
  const todayConnections = currentEngineer.todayConnections ?? 6;
  const pipStatus = currentEngineer.pipStatus || 'Safe';

  // Render Dev Hours vs Lead Gen Hours Chart (Chart.js)
  useEffect(() => {
    if (!chartCanvasRef.current) return;

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    const ctx = chartCanvasRef.current.getContext('2d');

    chartInstanceRef.current = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        datasets: [
          {
            label: 'Software Dev Hours (50%)',
            data: [4.0, 4.2, 3.8, 4.1, 4.0],
            backgroundColor: '#0a192f', // Aparaitech Dark Navy
            borderRadius: 6,
            barPercentage: 0.6,
            categoryPercentage: 0.7
          },
          {
            label: 'B2B Growth & Lead Gen Hours (50%)',
            data: [3.5, 3.8, 3.6, 3.7, 3.5],
            backgroundColor: '#00A3C4', // Vibrant Cyan
            borderRadius: 6,
            barPercentage: 0.6,
            categoryPercentage: 0.7
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: {
              boxWidth: 12,
              font: {
                family: 'Inter',
                size: 11,
                weight: 'bold'
              },
              color: '#334155'
            }
          },
          tooltip: {
            backgroundColor: '#0f172a',
            titleFont: { family: 'Inter', size: 12, weight: 'bold' },
            bodyFont: { family: 'Inter', size: 11 },
            padding: 10,
            cornerRadius: 8
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              font: { family: 'Inter', size: 11, weight: 'bold' },
              color: '#64748b'
            }
          },
          y: {
            beginAtZero: true,
            max: 5,
            ticks: {
              stepSize: 1,
              callback: (v) => `${v}h`,
              font: { family: 'Inter', size: 11 },
              color: '#94a3b8'
            },
            grid: { color: '#f1f5f9' }
          }
        }
      }
    });

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
      }
    };
  }, []);

  return (
    <div className="space-y-8 animate-fade-in font-sans">
      {/* ============================================================ */}
      {/* 1. Header Banner & Action Center */}
      {/* ============================================================ */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-900 text-white flex items-center gap-1.5 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse"></span>
              Full Stack Growth Engineer Portal
            </span>
            <span className="text-xs text-slate-400">·</span>
            <span className="text-xs font-bold text-slate-500">{currentEngineer.id}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {getGreeting()}, {currentEngineer.name.split(' ')[0]}
          </h1>
          <p className="text-sm text-slate-500 mt-1 flex items-center gap-2 font-medium">
            <i className="fa-regular fa-calendar text-cyan-600"></i>
            <span>{formattedDate}</span>
            <span className="text-slate-300">·</span>
            <span>Shift: 09:00 AM &ndash; 05:00 PM (50% Dev + 50% Growth)</span>
          </p>
        </div>

        {/* Action Center: Quick Actions */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => onNavigateTab('devHub')}
            className="px-4 py-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 rounded-xl font-bold text-xs shadow-2xs transition active:scale-95 flex items-center gap-2 cursor-pointer"
          >
            <i className="fa-solid fa-laptop-code text-cyan-600"></i>
            <span>Dev Tasks</span>
          </button>
          <button
            onClick={() => onNavigateTab('connections')}
            className="px-4 py-3 bg-cyan-50 border border-cyan-200 hover:bg-cyan-100/70 text-cyan-900 rounded-xl font-bold text-xs shadow-2xs transition active:scale-95 flex items-center gap-2 cursor-pointer"
          >
            <i className="fa-solid fa-handshake text-cyan-700"></i>
            <span>Client Connections</span>
          </button>
          <button
            onClick={() => onNavigateTab('tracker')}
            className="px-5 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs shadow-md transition active:scale-95 flex items-center gap-2 cursor-pointer"
          >
            <i className="fa-solid fa-pen-to-square text-cyan-400"></i>
            <span>Log 50/50 EOD</span>
          </button>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 2. Top Row: 4 Quick Stat Cards */}
      {/* ============================================================ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Commits Today */}
        <div
          onClick={() => onNavigateTab('devHub')}
          className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 group-hover:text-cyan-700 transition">
              Commits Pushed Today
            </span>
            <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-900 flex items-center justify-center text-sm shadow-2xs">
              <i className="fa-brands fa-github text-slate-800"></i>
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-3xl font-black text-slate-900 font-mono">{todayCommits}</div>
            <span
              className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                todayCommits >= 1
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-rose-50 text-rose-700 border border-rose-200'
              }`}
            >
              {todayCommits >= 1 ? 'Target Met (1+)' : 'Required: 1+'}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-2 font-medium">
            Morning Dev Sprint: Push GitHub commit before 1:00 PM
          </p>
        </div>

        {/* Card 2: New Leads Found */}
        <div
          onClick={() => onNavigateTab('connections')}
          className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 group-hover:text-cyan-700 transition">
              Leads Found Today
            </span>
            <div className="w-9 h-9 rounded-xl bg-cyan-50 text-cyan-600 border border-cyan-100 flex items-center justify-center text-sm shadow-2xs">
              <i className="fa-solid fa-magnifying-glass"></i>
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-3xl font-black text-slate-900 font-mono">{todayLeads}</div>
            <span className="text-xs font-bold text-cyan-700 bg-cyan-50 px-2 py-0.5 rounded-full border border-cyan-200 font-mono">
              Target: 3+
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-2 font-medium">
            Custom software leads sourced in US territories
          </p>
        </div>

        {/* Card 3: Clients Connected Today */}
        <div
          onClick={() => onNavigateTab('connections')}
          className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 group-hover:text-cyan-700 transition">
              Clients Connected Today
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center text-sm shadow-2xs">
              <i className="fa-solid fa-handshake"></i>
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-3xl font-black text-slate-900 font-mono">{todayConnections}</div>
            <span
              className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                todayConnections >= 5
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}
            >
              {todayConnections >= 5 ? 'Active Pace' : 'Goal: 5+'}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-2 font-medium">
            Via LinkedIn InMail, Cold Email, Upwork proposals
          </p>
        </div>

        {/* Card 4: Current PIP Status */}
        <div
          onClick={() => onNavigateTab('targets')}
          className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Current PIP Status
            </span>
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm shadow-2xs ${
                pipStatus === 'Safe'
                  ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                  : 'bg-amber-50 text-amber-600 border border-amber-100'
              }`}
            >
              <i className="fa-solid fa-shield-halved"></i>
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div
              className={`text-2xl font-black ${
                pipStatus === 'Safe' ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {pipStatus}
            </div>
            <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full font-mono">
              Score: {currentEngineer.pipScore || 85}%
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-2 font-medium">
            70% required to maintain good standing
          </p>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 3. Main Split View: Weekly Chart + Sticky Schedule Side Panel */}
      {/* ============================================================ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2 Cols): Weekly 50/50 Chart & Quick Workspaces */}
        <div className="lg:col-span-2 space-y-8">
          {/* Chart Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-black text-slate-900 tracking-tight">
                  Dev Hours vs. Lead Gen Hours (Weekly 50/50 Audit)
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Verified tracking of morning software coding (4.0h) vs afternoon B2B client sourcing (3.5h).
                </p>
              </div>
              <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full w-fit">
                Target: 4h Dev / 3.5h Growth
              </span>
            </div>

            <div className="h-64 sm:h-72 w-full">
              <canvas ref={chartCanvasRef}></canvas>
            </div>
          </div>

          {/* Quick Dual Track Workspaces Card */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div
              onClick={() => onNavigateTab('devHub')}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-slate-900 hover:shadow-md transition cursor-pointer space-y-2"
            >
              <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center text-xs">
                <i className="fa-solid fa-laptop-code text-cyan-400"></i>
              </div>
              <h4 className="text-sm font-bold text-slate-900">Morning Software Dev Hub</h4>
              <p className="text-xs text-slate-500">
                View assigned sprint tasks, link your daily GitHub commit, and report blockers before 1:00 PM.
              </p>
              <div className="text-xs font-bold text-cyan-700 flex items-center gap-1 pt-1">
                <span>Open Dev Hub</span>
                <i className="fa-solid fa-arrow-right text-[10px]"></i>
              </div>
            </div>

            <div
              onClick={() => onNavigateTab('connections')}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-[#00A3C4] hover:shadow-md transition cursor-pointer space-y-2"
            >
              <div className="w-8 h-8 rounded-lg bg-[#00A3C4] text-white flex items-center justify-center text-xs">
                <i className="fa-solid fa-handshake text-[#0a192f]"></i>
              </div>
              <h4 className="text-sm font-bold text-slate-900">Afternoon Client Connections</h4>
              <p className="text-xs text-slate-500">
                Log how clients connected today (InMail, email, Upwork), review leads found, and advance deals.
              </p>
              <div className="text-xs font-bold text-cyan-700 flex items-center gap-1 pt-1">
                <span>Open Lead Gen Hub</span>
                <i className="fa-solid fa-arrow-right text-[10px]"></i>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (1 Col): Sticky Daily Schedule & Rules Panel */}
        <div className="lg:col-span-1">
          <ScheduleAndRulesPanel />
        </div>
      </div>
    </div>
  );
}
