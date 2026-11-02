import React from 'react';

export default function TargetPerformanceView({ currentEngineer }) {
  const revTarget = currentEngineer.monthRevenueTarget || 50000;
  const currentRev = currentEngineer.currentMonthRevenue || 38500;
  const revPct = Math.min(100, Math.round((currentRev / revTarget) * 100));

  const totalDays = currentEngineer.trainingTotalDays || 120; // 4 months ~ 120 days
  const elapsedDays = currentEngineer.trainingDaysElapsed || 32;
  const daysRemaining = Math.max(0, totalDays - elapsedDays);
  const trainingPct = Math.min(100, Math.round((elapsedDays / totalDays) * 100));

  const pipStatus = currentEngineer.pipStatus || 'Safe';
  const pipScore = currentEngineer.pipScore || 85;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Title Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 bg-cyan-50 px-2.5 py-0.5 rounded-full border border-cyan-200">
              Evaluation & Milestones
            </span>
            <span className="text-xs text-slate-400">·</span>
            <span className="text-xs font-semibold text-slate-500">
              Growth Engineer: <strong className="text-slate-900">{currentEngineer.name}</strong> ({currentEngineer.id})
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Target & Performance Matrix
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Quarterly revenue goals, 4-month training countdown, and strict performance improvement plan (PIP) metrics.
          </p>
        </div>

        {/* Status Badge */}
        <div className="flex items-center gap-3">
          <div
            className={`px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 ${
              pipStatus === 'Safe'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-amber-50 text-amber-700 border-amber-200'
            }`}
          >
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                pipStatus === 'Safe' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'
              }`}
            ></span>
            <span>PIP Status: {pipStatus.toUpperCase()} ({pipScore}/100)</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Revenue Progress + 4-Month Countdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* ============================================================ */}
        {/* 1. Monthly Revenue Generation Goal */}
        {/* ============================================================ */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 hover:shadow-md transition">
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center text-sm shadow-sm">
                <i className="fa-solid fa-chart-line text-cyan-400"></i>
              </div>
              <div>
                <h2 className="text-base font-black text-slate-900">
                  Monthly Commercial Revenue Goal
                </h2>
                <p className="text-xs text-slate-500 font-medium">B2B Custom Software Target</p>
              </div>
            </div>
            <span className="text-xs font-bold text-cyan-700 bg-cyan-50 px-2.5 py-1 rounded-full border border-cyan-200 font-mono">
              ₹50,000 / month
            </span>
          </div>

          <div className="space-y-6">
            <div>
              <div className="flex items-baseline justify-between mb-2">
                <span className="text-2xl font-black text-slate-900 font-mono">
                  ₹{currentRev.toLocaleString()}
                </span>
                <span className="text-xs font-bold text-slate-500">
                  {revPct}% of ₹{revTarget.toLocaleString()} Goal
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-slate-100 h-3.5 rounded-full overflow-hidden p-0.5 border border-slate-200">
                <div
                  className="bg-gradient-to-r from-cyan-500 to-blue-600 h-full rounded-full transition-all duration-700 shadow-xs"
                  style={{ width: `${revPct}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[11px] text-slate-400 mt-2 font-medium">
                <span>₹0 (Baseline)</span>
                <span>₹35,000 (70% Target Threshold)</span>
                <span>₹50,000 (Target)</span>
              </div>
            </div>

            {/* Target Breakdown Metric Pills */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-0.5">
                  Remaining Gap
                </div>
                <div className="text-base font-black text-slate-800 font-mono">
                  ₹{Math.max(0, revTarget - currentRev).toLocaleString()}
                </div>
                <p className="text-[10px] text-slate-500 mt-0.5">Requires ~1 more custom MVP deal</p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-0.5">
                  Target Attainment
                </div>
                <div className="text-base font-black text-emerald-600 font-mono">
                  {revPct >= 70 ? 'PASSING (70%+)' : 'NEEDS ACCELERATION'}
                </div>
                <p className="text-[10px] text-slate-500 mt-0.5">70% mandatory to clear review</p>
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* 2. Visual 4-Month Training Countdown */}
        {/* ============================================================ */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 hover:shadow-md transition">
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center text-sm shadow-sm">
                <i className="fa-solid fa-graduation-cap text-cyan-400"></i>
              </div>
              <div>
                <h2 className="text-base font-black text-slate-900">
                  4-Month Training & Induction Program
                </h2>
                <p className="text-xs text-slate-500 font-medium">Evaluation Cohort 2026</p>
              </div>
            </div>
            <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
              Month 2 of 4
            </span>
          </div>

          <div className="space-y-6">
            <div>
              <div className="flex items-baseline justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-black text-slate-900 font-mono">{daysRemaining}</span>
                  <span className="text-xs font-bold text-slate-600 uppercase">Days Remaining</span>
                </div>
                <span className="text-xs font-bold text-slate-500 font-mono">
                  {elapsedDays} / {totalDays} Days ({trainingPct}%)
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-slate-100 h-3.5 rounded-full overflow-hidden p-0.5 border border-slate-200">
                <div
                  className="bg-gradient-to-r from-slate-700 to-slate-900 h-full rounded-full transition-all duration-700"
                  style={{ width: `${trainingPct}%` }}
                ></div>
              </div>
            </div>

            {/* 4 Milestones Progression */}
            <div className="grid grid-cols-4 gap-2 pt-1 text-center">
              <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900">
                <div className="text-[10px] font-black uppercase">Month 1</div>
                <div className="text-xs font-bold mt-0.5">Induction</div>
                <i className="fa-solid fa-check text-[10px] text-emerald-600 mt-1"></i>
              </div>

              <div className="p-2.5 rounded-lg bg-cyan-50 border border-cyan-300 text-cyan-900 ring-2 ring-cyan-100">
                <div className="text-[10px] font-black uppercase text-cyan-700">Month 2</div>
                <div className="text-xs font-black mt-0.5">Sprints</div>
                <span className="text-[9px] font-bold text-cyan-600 block mt-0.5">CURRENT</span>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-500">
                <div className="text-[10px] font-bold uppercase">Month 3</div>
                <div className="text-xs font-semibold mt-0.5">Pipeline</div>
                <i className="fa-solid fa-lock text-[10px] text-slate-400 mt-1"></i>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-500">
                <div className="text-[10px] font-bold uppercase">Month 4</div>
                <div className="text-xs font-semibold mt-0.5">Appraisal</div>
                <i className="fa-solid fa-flag-checkered text-[10px] text-slate-400 mt-1"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Strict Corporate Rules & PIP Accountability Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 hover:shadow-md transition">
        <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center text-sm shadow-sm">
            <i className="fa-solid fa-scale-balanced"></i>
          </div>
          <div>
            <h2 className="text-base font-black text-slate-900">
              Mandatory Operational Rules & PIP Criteria
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Aparaitech Software Corporate Governance & Disciplinary Policy
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-3">
            <div className="w-7 h-7 rounded-lg bg-slate-900 text-white flex items-center justify-center text-xs shrink-0 mt-0.5">
              1
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 mb-0.5">
                No Personal Leaves Permitted During Probation
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Attendance is mandatory on all working days. Unscheduled or unauthorized personal absences trigger immediate disciplinary notice and stipend deduction.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-3">
            <div className="w-7 h-7 rounded-lg bg-slate-900 text-white flex items-center justify-center text-xs shrink-0 mt-0.5">
              2
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 mb-0.5">
                70% Composite Target Required to Clear PIP
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Engineers on PIP or probation must sustain a minimum of 70% target attainment across both verified GitHub code commits and qualified B2B client leads.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-3">
            <div className="w-7 h-7 rounded-lg bg-slate-900 text-white flex items-center justify-center text-xs shrink-0 mt-0.5">
              3
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 mb-0.5">
                1+ Daily Verified GitHub Commit Before 1:00 PM
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Morning engineering sprints (09:00 AM – 01:00 PM) must culminate in a pushed commit to the organization repository. Zero commits by 1:00 PM is audited as non-compliance.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-3">
            <div className="w-7 h-7 rounded-lg bg-slate-900 text-white flex items-center justify-center text-xs shrink-0 mt-0.5">
              4
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 mb-0.5">
                05:00 PM Strict Dual Reporting Cutoff
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Both Tech and Growth reports must be finalized between 4:30 PM &ndash; 5:00 PM. The portal locks at 5:00 PM sharp; missing reports are logged as unapproved absence.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
