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
  const todayConnections = currentEngineer.todayConnections ?? 22;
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
            label: 'B2B Client Growth Hours (50%)',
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
            <span>Shift: 09:00 AM &ndash; 05:00 PM</span>
            <span className="text-slate-300">·</span>
            <span className="text-slate-700 font-bold">Team Lead: Anurag Nand</span>
          </p>
        </div>

        {/* Action Center: Quick CTA Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => onNavigateTab('software')}
            className="px-5 py-3 bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 rounded-xl font-bold text-xs shadow-2xs hover:shadow-sm transition-all flex items-center gap-2 cursor-pointer"
          >
            <i className="fa-solid fa-code text-blue-600"></i>
            <span>Dev Tasks</span>
          </button>
          <button
            onClick={() => onNavigateTab('tracker')}
            className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center gap-2.5 group cursor-pointer"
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
            Morning Dev Sprint: Push GitHub before 1:00 PM
          </p>
        </div>

        {/* Card 2: New Leads Found Today */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Leads Found Today
            </span>
            <div className="w-9 h-9 rounded-xl bg-cyan-50 text-cyan-600 border border-cyan-100 flex items-center justify-center text-sm shadow-2xs">
              <i className="fa-solid fa-magnifying-glass-chart"></i>
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-3xl font-black text-slate-900 font-mono">{todayLeads}</div>
            <span className="text-xs font-bold text-cyan-700 bg-cyan-50 px-2 py-0.5 rounded-full border border-cyan-200 font-mono">
              Target: 3+
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-2 font-medium">
            Verified accounts in Texas, California, & US targets
          </p>
        </div>

        {/* Card 3: Clients Connected Today */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Clients Connected Today
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center text-sm shadow-2xs">
              <i className="fa-solid fa-comments"></i>
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-3xl font-black text-slate-900 font-mono">{todayConnections}</div>
            <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200 font-mono">
              Target: 20+
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-2 font-medium">
            LinkedIn InMail, Upwork proposals, & BlastBee
          </p>
        </div>

        {/* Card 4: PIP Standing */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Current Standing
            </span>
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 border border-purple-100 flex items-center justify-center text-sm shadow-2xs">
              <i className="fa-solid fa-shield-check"></i>
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-2xl font-black text-slate-900">{pipStatus}</div>
            <span
              className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
                pipStatus === 'Safe'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              Score: {currentEngineer.pipScore || 85}%
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-2 font-medium">
            {pipStatus === 'Safe' ? 'Target clearance threshold met' : 'Requires daily GitHub & lead quota'}
          </p>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 3. Middle Section: Split Chart + Shift Schedule Panel */}
      {/* ============================================================ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: 50/50 Weekly Split Hours Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition">
          <div>
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-black text-slate-900 tracking-tight">
                  Weekly 50/50 Split (Engineering vs. B2B Client Growth)
                </h2>
                <p className="text-xs text-slate-500 font-medium">
                  Verified daily breakdown: 4.0h coding sprints + 3.5h digital lead generation.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
                  This Week
                </span>
              </div>
            </div>

            {/* Chart Container */}
            <div className="relative h-64 sm:h-72 w-full mt-2">
              <canvas ref={chartCanvasRef}></canvas>
            </div>
          </div>

          {/* Quick Metrics Footer */}
          <div className="grid grid-cols-3 gap-4 pt-5 mt-4 border-t border-slate-100 text-center">
            <div>
              <div className="text-[11px] text-slate-500 font-semibold uppercase">Total Dev Hours</div>
              <div className="text-lg font-black text-slate-900 font-mono mt-0.5">
                {currentEngineer.weeklyDevHours || 20} hrs
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 font-semibold uppercase">Total Growth Hours</div>
              <div className="text-lg font-black text-[#00A3C4] font-mono mt-0.5">
                {currentEngineer.weeklyGrowthHours || 17.5} hrs
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 font-semibold uppercase">Quota Ratio</div>
              <div className="text-lg font-black text-emerald-600 font-mono mt-0.5">
                53% / 47%
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Shift Schedule & Policy Panel */}
        <div className="lg:col-span-1">
          <ScheduleAndRulesPanel />
        </div>
      </div>

      {/* ============================================================ */}
      {/* 4. NEW: Today's Client Connections & Sourced Leads Matrix */}
      {/* ============================================================ */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 hover:shadow-md transition">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-6 border-b border-slate-100 gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-700 bg-cyan-50 px-2.5 py-0.5 rounded-full border border-cyan-200">
                Digital Client Sourcing
              </span>
              <span className="text-xs font-semibold text-slate-400">·</span>
              <span className="text-xs font-bold text-slate-500">No Cold Calling / Student Calling</span>
            </div>
            <h2 className="text-base font-black text-slate-900 tracking-tight">
              Today's Client Connections & Qualified Leads Found
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Track how high-value custom software clients connected today across digital outreach channels.
            </p>
          </div>

          <button
            onClick={() => onNavigateTab('kanban')}
            className="text-xs font-bold text-cyan-600 hover:text-cyan-800 flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <span>Open Pipeline Kanban</span>
            <i className="fa-solid fa-arrow-right text-[10px]"></i>
          </button>
        </div>

        {/* Connection Channels Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <i className="fa-brands fa-linkedin text-blue-600"></i> LinkedIn
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded">CTO Outreach</span>
            </div>
            <div className="text-2xl font-black text-slate-900 font-mono">12</div>
            <p className="text-[11px] text-slate-400 mt-1">InMail / Connection msgs sent</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <i className="fa-brands fa-upwork text-emerald-600"></i> Upwork
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded">Proposals</span>
            </div>
            <div className="text-2xl font-black text-slate-900 font-mono">4</div>
            <p className="text-[11px] text-slate-400 mt-1">Custom dev proposals placed</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <i className="fa-solid fa-envelope text-rose-500"></i> Cold Email
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 bg-rose-100 text-rose-800 rounded">BlastBee</span>
            </div>
            <div className="text-2xl font-black text-slate-900 font-mono">18</div>
            <p className="text-[11px] text-slate-400 mt-1">Direct personalized sequences</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <i className="fa-solid fa-globe text-cyan-600"></i> Inbound / Web
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 bg-cyan-100 text-cyan-800 rounded">Demos</span>
            </div>
            <div className="text-2xl font-black text-slate-900 font-mono">2</div>
            <p className="text-[11px] text-slate-400 mt-1">Website inquiries & demos</p>
          </div>
        </div>

        {/* Recently Sourced Leads Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-900 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-2.5 px-3">Company & Prospect</th>
                <th className="py-2.5 px-3">How Connected</th>
                <th className="py-2.5 px-3">Target Software Need</th>
                <th className="py-2.5 px-3">Deal Value</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {myLeads.slice(0, 4).map((lead) => (
                <tr key={lead.id} className="hover:bg-slate-50/50 transition">
                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-900">{lead.company}</div>
                    <div className="text-[11px] text-slate-400">{lead.name} · {lead.city}</div>
                  </td>
                  <td className="py-3 px-3">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold text-[11px]">
                      {lead.channel === 'LinkedIn' && <i className="fa-brands fa-linkedin text-blue-600"></i>}
                      {lead.channel === 'Upwork' && <i className="fa-brands fa-upwork text-emerald-600"></i>}
                      {lead.channel === 'Cold Email' && <i className="fa-solid fa-envelope text-rose-500"></i>}
                      {lead.channel === 'Website Inbound' && <i className="fa-solid fa-globe text-cyan-600"></i>}
                      {lead.channel || 'LinkedIn'}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-800 font-medium">
                    {lead.targetService}
                  </td>
                  <td className="py-3 px-3 font-bold text-slate-900 font-mono">
                    {lead.value}
                  </td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-50 text-cyan-700 border border-cyan-200">
                      {lead.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      onClick={() => onNavigateTab('kanban')}
                      className="text-xs font-semibold text-slate-700 hover:text-cyan-600 cursor-pointer"
                    >
                      View Card &rarr;
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
