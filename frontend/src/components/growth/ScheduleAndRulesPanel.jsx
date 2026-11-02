import React, { useState, useEffect } from 'react';
import { SCHEDULE_RULES } from './growthState';

export default function ScheduleAndRulesPanel({ compact = false }) {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  // Determine active time block
  const getActiveBlockIndex = () => {
    const hours = currentTime.getHours();
    const minutes = currentTime.getMinutes();
    const totalMinutes = hours * 60 + minutes;

    // 9:00 AM = 540 min, 1:00 PM = 780 min, 1:45 PM = 825 min, 4:30 PM = 990 min, 5:00 PM = 1020 min
    if (totalMinutes < 540) return -1; // Before shift
    if (totalMinutes >= 540 && totalMinutes < 780) return 1; // Dev Sprint
    if (totalMinutes >= 780 && totalMinutes < 825) return 2; // Lunch
    if (totalMinutes >= 825 && totalMinutes < 990) return 3; // Outreach
    if (totalMinutes >= 990 && totalMinutes < 1020) return 4; // EOD Report
    return 5; // Logout / Post shift
  };

  const activeIndex = getActiveBlockIndex();

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 relative overflow-hidden transition-all duration-300 hover:shadow-md">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center text-sm shadow-sm">
            <i className="fa-solid fa-clock-rotate-left text-cyan-400"></i>
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">50/50 Daily Protocol</h3>
            <p className="text-xs text-slate-500 font-medium">Shift: 09:00 AM &ndash; 05:00 PM</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          Live Shift
        </span>
      </div>

      {/* Timeline List */}
      <div className="relative pl-5 space-y-4 before:content-[''] before:absolute before:left-[11px] before:top-2 before:bottom-3 before:w-[2px] before:bg-slate-200">
        {SCHEDULE_RULES.map((rule, idx) => {
          const isActive = idx === activeIndex;
          const isPassed = activeIndex > idx;

          return (
            <div key={idx} className="relative group">
              {/* Timeline Dot */}
              <div
                className={`absolute -left-[27px] top-1.5 w-6 h-6 rounded-full flex items-center justify-center text-[10px] transition-all duration-300 ${
                  isActive
                    ? 'bg-cyan-500 text-white ring-4 ring-cyan-100 shadow-sm'
                    : isPassed
                    ? 'bg-slate-800 text-white'
                    : 'bg-white border-2 border-slate-300 text-slate-400'
                }`}
              >
                {isPassed ? (
                  <i className="fa-solid fa-check text-[9px]"></i>
                ) : (
                  <i className={`fa-solid ${rule.icon} text-[10px]`}></i>
                )}
              </div>

              {/* Card Box */}
              <div
                className={`p-3.5 rounded-xl border transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-50/70 to-blue-50/40 border-cyan-300 shadow-sm'
                    : 'bg-slate-50/50 border-slate-200/70 hover:bg-slate-50 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className={`text-xs font-bold ${isActive ? 'text-cyan-800' : 'text-slate-800'}`}>
                    {rule.time}
                  </span>
                  {isActive && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-600 text-white animate-pulse">
                      Active Sprint
                    </span>
                  )}
                </div>
                <div className="text-xs font-semibold text-slate-800 mb-0.5">{rule.title}</div>
                {!compact && (
                  <p className="text-[11px] text-slate-500 leading-relaxed font-normal">{rule.desc}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Mandatory Notice Banner */}
      <div className="mt-5 p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
        <i className="fa-solid fa-triangle-exclamation text-amber-600 mt-0.5 text-sm shrink-0"></i>
        <div className="leading-relaxed">
          <strong className="font-bold text-amber-950">Strict 5:00 PM EOD Lockdown:</strong> Dual Dev & Outreach report must be submitted before 5:00 PM. System locks submissions automatically.
        </div>
      </div>
    </div>
  );
}
