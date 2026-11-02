import React, { useState, useEffect } from 'react';
import {
  GROWTH_ENGINEERS,
  INITIAL_LEADS,
  INITIAL_EOD_REPORTS
} from './growthState';
import GrowthDashboard from './GrowthDashboard';
import DailyWorkTracker from './DailyWorkTracker';
import LeadPipelineKanban from './LeadPipelineKanban';
import TargetPerformanceView from './TargetPerformanceView';
import ScheduleAndRulesPanel from './ScheduleAndRulesPanel';
import GrowthAdminManagerView from './GrowthAdminManagerView';

export default function GrowthEngineerPortal({
  currentUser,
  onNavigateHome,
  showToast
}) {
  // Determine initial engineer matching currentUser if possible
  const findMatchingEngineer = () => {
    if (!currentUser) return GROWTH_ENGINEERS[0];
    const email = (currentUser.email || '').toLowerCase().trim();
    const id = String(currentUser.empId || '').trim();
    const name = (currentUser.name || '').toLowerCase();

    const match = GROWTH_ENGINEERS.find(
      (eng) =>
        eng.email.toLowerCase() === email ||
        eng.id === id ||
        eng.id.replace('AP', '') === id ||
        name.includes(eng.name.split(' ')[0].toLowerCase())
    );
    return match || GROWTH_ENGINEERS[0];
  };

  const [activeSubTab, setActiveSubTab] = useState('dashboard');
  const [selectedEngineer, setSelectedEngineer] = useState(findMatchingEngineer());
  const [userRole, setUserRole] = useState(currentUser?.role === 'admin' ? 'admin' : 'engineer');

  // Global state stored in localStorage for persistence
  const [leads, setLeads] = useState(() => {
    const saved = localStorage.getItem('aparaitech_growth_leads');
    return saved ? JSON.parse(saved) : INITIAL_LEADS;
  });

  const [eodReports, setEodReports] = useState(() => {
    const saved = localStorage.getItem('aparaitech_growth_eod_reports');
    return saved ? JSON.parse(saved) : INITIAL_EOD_REPORTS;
  });

  const [engineersList, setEngineersList] = useState(() => {
    const saved = localStorage.getItem('aparaitech_growth_engineers');
    return saved ? JSON.parse(saved) : GROWTH_ENGINEERS;
  });

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('aparaitech_growth_leads', JSON.stringify(leads));
  }, [leads]);

  useEffect(() => {
    localStorage.setItem('aparaitech_growth_eod_reports', JSON.stringify(eodReports));
  }, [eodReports]);

  useEffect(() => {
    localStorage.setItem('aparaitech_growth_engineers', JSON.stringify(engineersList));
  }, [engineersList]);

  // Handler for new EOD report submission
  const handleAddReport = (newReport) => {
    setEodReports((prev) => [newReport, ...prev]);

    // Update selected engineer stats
    setEngineersList((prev) =>
      prev.map((eng) => {
        if (eng.id === newReport.engineerId || eng.name === newReport.engineerName) {
          return {
            ...eng,
            todayCommits: eng.todayCommits + 1,
            todayLeads: eng.todayLeads + (newReport.leadsSourced || 0),
            todayOutreach: eng.todayOutreach + (newReport.outreachSent || 0)
          };
        }
        return eng;
      })
    );

    // Also update selectedEngineer in local view
    if (selectedEngineer.id === newReport.engineerId) {
      setSelectedEngineer((prev) => ({
        ...prev,
        todayCommits: prev.todayCommits + 1,
        todayLeads: prev.todayLeads + (newReport.leadsSourced || 0),
        todayOutreach: prev.todayOutreach + (newReport.outreachSent || 0)
      }));
    }
  };

  // Handler for manager approving/flagging reports
  const handleApproveReport = (reportId, newStatus, comment) => {
    setEodReports((prev) =>
      prev.map((rep) =>
        rep.id === reportId ? { ...rep, status: newStatus, managerComment: comment } : rep
      )
    );
  };

  // Handler for manager lead territory distribution
  const handleDistributeLeads = ({ engineerId, engineerName, city, industry, count }) => {
    const generatedLeads = [];
    const companies = [
      `${city.split(',')[0]} Medical Center`,
      `${city.split(',')[0]} Diagnostic Lab`,
      `${city.split(',')[0]} Health Partners`,
      `${city.split(',')[0]} Dental Care`,
      `${city.split(',')[0]} Specialty Clinic`
    ];

    for (let i = 0; i < count; i++) {
      const comp = companies[i % companies.length] + ` (#${i + 1})`;
      generatedLeads.push({
        id: `lead-dist-${Date.now()}-${i}`,
        name: `Lead Contact ${i + 1}`,
        company: comp,
        city: city,
        industry: industry,
        targetService: 'Custom Web & Mobile App',
        value: `$${(3000 + (i % 4) * 800).toLocaleString()}`,
        status: 'Sourced',
        assignedTo: engineerName,
        assignedEmail:
          engineersList.find((e) => e.id === engineerId)?.email || 'rajputaashu204@gmail.com',
        createdAt: new Date().toISOString().slice(0, 10),
        notes: `Territory dispatch: ${industry} in ${city}.`
      });
    }

    setLeads((prev) => [...generatedLeads, ...prev]);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-800 font-sans pb-16">
      {/* ============================================================ */}
      {/* Top Application Bar (Infosys/AWS Light Standard) */}
      {/* ============================================================ */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-8 py-3.5 shadow-2xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Logo & Identity */}
          <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#0a192f] text-white flex items-center justify-center font-black text-lg shadow-sm border border-slate-800">
                <span className="text-[#00A3C4]">A</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-black tracking-tight text-[#111827]">
                    APARAITECH SOFTWARE
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-800 border border-cyan-200">
                    GROWTH ENGINE
                  </span>
                </div>
                <div className="text-[11px] text-[#475569] font-medium">
                  Full Stack Growth Engineer Portal (50% Dev + 50% Growth)
                </div>
              </div>
            </div>

            {/* Back to Classic HRMS / Main Hub */}
            {onNavigateHome && (
              <button
                onClick={onNavigateHome}
                title="Switch back to Attendance & Classic HRMS"
                className="md:hidden text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
              >
                <i className="fa-solid fa-arrow-left mr-1"></i> Hub
              </button>
            )}
          </div>

          {/* Active Profile & View Switchers */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
            {/* Engineer Profile Switcher (For Ashvini, Shraddha, Dnyaneshwari, Shital) */}
            <div className="flex items-center gap-1.5 bg-slate-100/80 p-1 rounded-xl border border-slate-200 text-xs">
              <span className="text-[10px] font-bold text-slate-500 uppercase px-2">Profile:</span>
              {engineersList.map((eng) => {
                const isSelected = selectedEngineer.id === eng.id;
                const shortName = eng.name.split(' ')[0];
                return (
                  <button
                    key={eng.id}
                    onClick={() => {
                      setSelectedEngineer(eng);
                      if (showToast) showToast(`Switched view to ${eng.name}`, 'info');
                    }}
                    className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                    }`}
                  >
                    {shortName}
                  </button>
                );
              })}
            </div>

            {/* Role Switcher: Engineer vs Manager */}
            <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl text-xs text-white">
              <button
                onClick={() => {
                  setUserRole('engineer');
                  if (activeSubTab === 'admin') setActiveSubTab('dashboard');
                }}
                className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer flex items-center gap-1.5 ${
                  userRole === 'engineer'
                    ? 'bg-[#00A3C4] text-white shadow-xs'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <i className="fa-solid fa-laptop-code text-[11px]"></i>
                <span>Engineer</span>
              </button>
              <button
                onClick={() => {
                  setUserRole('admin');
                  setActiveSubTab('admin');
                }}
                className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer flex items-center gap-1.5 ${
                  userRole === 'admin'
                    ? 'bg-[#00A3C4] text-white shadow-xs'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <i className="fa-solid fa-user-shield text-[11px]"></i>
                <span>Manager</span>
              </button>
            </div>

            {/* Return to Classic HRMS Button */}
            {onNavigateHome && (
              <button
                onClick={onNavigateHome}
                className="hidden md:flex items-center gap-2 text-xs font-bold px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900 shadow-2xs transition"
              >
                <i className="fa-solid fa-arrow-left text-[11px]"></i>
                <span>Main Portal Hub</span>
              </button>
            )}
          </div>
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="max-w-7xl mx-auto mt-3 pt-2 border-t border-slate-100 flex items-center justify-between overflow-x-auto">
          <nav className="flex space-x-1 sm:space-x-2 min-w-max">
            <button
              onClick={() => setActiveSubTab('dashboard')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeSubTab === 'dashboard'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <i
                className={`fa-solid fa-gauge-high ${
                  activeSubTab === 'dashboard' ? 'text-[#00A3C4]' : 'text-slate-400'
                }`}
              ></i>
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => setActiveSubTab('tracker')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeSubTab === 'tracker'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <i
                className={`fa-solid fa-code-commit ${
                  activeSubTab === 'tracker' ? 'text-[#00A3C4]' : 'text-slate-400'
                }`}
              ></i>
              <span>50/50 Work Tracker</span>
            </button>

            <button
              onClick={() => setActiveSubTab('kanban')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeSubTab === 'kanban'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <i
                className={`fa-solid fa-network-wired ${
                  activeSubTab === 'kanban' ? 'text-[#00A3C4]' : 'text-slate-400'
                }`}
              ></i>
              <span>B2B Lead Pipeline</span>
            </button>

            <button
              onClick={() => setActiveSubTab('performance')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeSubTab === 'performance'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <i
                className={`fa-solid fa-bullseye ${
                  activeSubTab === 'performance' ? 'text-[#00A3C4]' : 'text-slate-400'
                }`}
              ></i>
              <span>Targets & PIP Matrix</span>
            </button>

            <button
              onClick={() => setActiveSubTab('rules')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeSubTab === 'rules'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <i
                className={`fa-solid fa-calendar-check ${
                  activeSubTab === 'rules' ? 'text-[#00A3C4]' : 'text-slate-400'
                }`}
              ></i>
              <span>Shift Schedule & Rules</span>
            </button>

            {userRole === 'admin' && (
              <button
                onClick={() => setActiveSubTab('admin')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  activeSubTab === 'admin'
                    ? 'bg-purple-900 text-white shadow-sm'
                    : 'text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200'
                }`}
              >
                <i className="fa-solid fa-shield-halved text-purple-400"></i>
                <span>Manager Command</span>
              </button>
            )}
          </nav>

          <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>EOD Lock: 05:00 PM Sharp</span>
          </div>
        </div>
      </header>

      {/* ============================================================ */}
      {/* Main Content Area */}
      {/* ============================================================ */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 mt-8 space-y-8">
        {activeSubTab === 'dashboard' && (
          <GrowthDashboard
            currentEngineer={selectedEngineer}
            onNavigateTab={setActiveSubTab}
            eodReports={eodReports}
            leads={leads}
          />
        )}

        {activeSubTab === 'tracker' && (
          <DailyWorkTracker
            currentEngineer={selectedEngineer}
            eodReports={eodReports}
            onAddReport={handleAddReport}
            showToast={showToast}
          />
        )}

        {activeSubTab === 'kanban' && (
          <LeadPipelineKanban
            leads={leads}
            onUpdateLeads={setLeads}
            currentEngineer={selectedEngineer}
            showToast={showToast}
          />
        )}

        {activeSubTab === 'performance' && (
          <TargetPerformanceView currentEngineer={selectedEngineer} />
        )}

        {activeSubTab === 'rules' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <ScheduleAndRulesPanel compact={false} />
          </div>
        )}

        {activeSubTab === 'admin' && (
          <GrowthAdminManagerView
            engineers={engineersList}
            eodReports={eodReports}
            onApproveReport={handleApproveReport}
            onDistributeLeads={handleDistributeLeads}
            showToast={showToast}
          />
        )}
      </main>
    </div>
  );
}
