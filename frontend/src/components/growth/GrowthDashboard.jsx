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

  // Calculate live stats for current engineer
  const myReports = eodReports.filter(
    (r) => r.engineerId === currentEngineer.id || r.engineerName === currentEngineer.name
  );
  const myLeads = leads.filter(
    (l) => l.assignedTo === currentEngineer.name || l.assignedEmail === currentEngineer.email
  );

  const todayCommits = currentEngineer.todayCommits ?? 1;
  const todayLeads = currentEngineer.todayLeads ?? 3;
  const todayOutreach = currentEngineer.todayOutreach ?? 20;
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
            label: 'B2B Outreach Hours (50%)',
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
              font: { family: 'Inter', size: 11, weight: '600' },
              color: '#64748b'
            }
          },
          y: {
            min: 0,
            max: 5,
            ticks: {
              stepSize: 1,
              font: { family: 'Inter', size: 11 },
              color: '#64748b',
              callback: (val) => `${val}h`
            },
            grid: {
              color: '#f1f5f9'
            }
          }
        }
      }
    });

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
      }
    };
  }, [currentEngineer]);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* ============================================================ */}
      {/* 1. Header Banner */}
      {/* ============================================================ */}
      <div className="bg-white p-7 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 transition hover:shadow-md">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-bold bg-cyan-50 text-cyan-700 border border-cyan-200">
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
            <span>Shift 2: 09:00 AM &ndash; 05:00 PM</span>
          </p>
        </div>

        {/* Action Center: Quick CTA Button */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigateTab('tracker')}
            className="px-6 py-3.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-sm shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center gap-2.5 group cursor-pointer"
          >
            <i className="fa-solid fa-pen-to-square text-cyan-400 group-hover:rotate-12 transition-transform"></i>
            <span>Log Today's Work</span>
          </button>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 2. Top Row: 4 Quick Stat Cards */}
      {/* ============================================================ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Commits Today */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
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
            Morning Sprint: Commit pushed before 1:00 PM
          </p>
        </div>

        {/* Card 2: New Leads Sourced */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              New Leads Sourced
            </span>
            <div className="w-9 h-9 rounded-xl bg-cyan-50 text-cyan-600 border border-cyan-100 flex items-center justify-center text-sm shadow-2xs">
              <i className="fa-solid fa-address-card"></i>
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-3xl font-black text-slate-900 font-mono">{todayLeads}</div>
            <span className="text-xs font-bold text-cyan-700 bg-cyan-50 px-2 py-0.5 rounded-full border border-cyan-200 font-mono">
              Target: 3+
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-2 font-medium">
            Google Maps, Upwork, and LinkedIn sourcing
          </p>
        </div>

        {/* Card 3: Outreach Sent */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Outreach Sent
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center text-sm shadow-2xs">
              <i className="fa-solid fa-paper-plane"></i>
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-3xl font-black text-slate-900 font-mono">{todayOutreach}</div>
            <span
              className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                todayOutreach >= 20
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}
            >
              {todayOutreach >= 20 ? 'Target Met (20+)' : `${20 - todayOutreach} more to goal`}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-2 font-medium">
            Emails, DMs & direct phone pitches
          </p>
        </div>

        {/* Card 4: Current PIP Status */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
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
        {/* Left Column (2 Cols): Weekly 50/50 Chart & Recent Deal Pipeline */}
        <div className="lg:col-span-2 space-y-8">
          {/* Chart Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-black text-slate-900 tracking-tight">
                  Dev Hours vs. Lead Gen Hours (Weekly 50/50 Audit)
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Verified tracking of morning software coding vs afternoon commercial outreach.
                </p>
              </div>
              <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full w-fit">
                Target: 4h Dev / 3.5h Growth
              </span>
            </div>

            <div className="h-64 relative">
              <canvas ref={chartCanvasRef}></canvas>
            </div>
          </div>

          {/* Quick Active Prospects Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-black text-slate-900 tracking-tight">
                  Active Custom Software Deals
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  High-priority B2B prospects assigned to {currentEngineer.name.split(' ')[0]}.
                </p>
              </div>
              <button
                onClick={() => onNavigateTab('kanban')}
                className="text-xs font-bold text-cyan-600 hover:text-cyan-700 flex items-center gap-1.5"
              >
                <span>View Full Pipeline</span>
                <i className="fa-solid fa-arrow-right text-[10px]"></i>
              </button>
            </div>

            <div className="space-y-3">
              {myLeads.slice(0, 3).map((lead) => (
                <div
                  key={lead.id}
                  className="p-3.5 rounded-xl border border-slate-200/70 bg-slate-50/50 hover:bg-slate-50 transition flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-slate-900 truncate">{lead.company}</h4>
                    <p className="text-[11px] text-slate-500">
                      {lead.targetService} &middot; <span className="text-slate-700">{lead.city}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="text-xs font-black text-emerald-600 font-mono bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                      {lead.value}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                      {lead.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (1 Col): Daily Schedule & Shift Rules (Sticky Panel) */}
        <div className="lg:col-span-1">
          <div className="sticky top-24">
            <ScheduleAndRulesPanel />
          </div>
        </div>
      </div>
    </div>
  );
}
