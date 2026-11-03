import React, { useState, useEffect } from 'react';
import {
  GROWTH_ENGINEERS,
  GROWTH_TEAM_LEAD,
  INITIAL_LEADS,
  INITIAL_EOD_REPORTS
} from './growthState';
import GrowthDashboard from './GrowthDashboard';
import DailyWorkTracker from './DailyWorkTracker';
import LeadPipelineKanban from './LeadPipelineKanban';
import TargetPerformanceView from './TargetPerformanceView';
import ScheduleAndRulesPanel from './ScheduleAndRulesPanel';
import GrowthAdminManagerView from './GrowthAdminManagerView';
import GrowthSoftwareDevView from './GrowthSoftwareDevView';
import EmployeePanel from '../EmployeePanel';

export const isGrowthTLUser = (u) => {
  if (!u) return false;
  const email = (u.email || '').toLowerCase().trim();
  const empId = String(u.empId || '').trim().toUpperCase();
  return (
    u.role === 'admin' ||
    u.role === 'hr' ||
    email === 'anunand2004@gmail.com' ||
    email === 'anurag.aparaitech@gmail.com' ||
    empId === '7017' ||
    empId === 'AP7017'
  );
};

export default function GrowthEngineerPortal({
  currentUser,
  setCurrentUser,
  onNavigateHome,
  showToast
}) {
  const isTL = isGrowthTLUser(currentUser);

  // Determine initial engineer matching currentUser if possible
  const findMatchingEngineer = () => {
    if (!currentUser) return GROWTH_ENGINEERS[0];
    const email = (currentUser.email || '').toLowerCase().trim();
    const id = String(currentUser.empId || '').trim().toUpperCase();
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
  const [userRole, setUserRole] = useState(isTL ? 'admin' : 'engineer');

  // Enforce role and engineer locking for regular engineers (Ashvini, Shraddha, etc.)
  useEffect(() => {
    if (!isTL) {
      setUserRole('engineer');
      setSelectedEngineer(findMatchingEngineer());
      if (activeSubTab === 'admin') {
        setActiveSubTab('dashboard');
      }
    }
  }, [currentUser, isTL]);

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
            todayCommits: (eng.todayCommits || 0) + 1,
            todayLeads: (eng.todayLeads || 0) + (newReport.leadsSourced || 0),
            todayConnections: (eng.todayConnections || 0) + (newReport.clientsConnected || newReport.outreachSent || 0)
          };
        }
        return eng;
      })
    );

    // Also update selectedEngineer in local view
    if (selectedEngineer.id === newReport.engineerId) {
      setSelectedEngineer((prev) => ({
        ...prev,
        todayCommits: (prev.todayCommits || 0) + 1,
        todayLeads: (prev.todayLeads || 0) + (newReport.leadsSourced || 0),
        todayConnections: (prev.todayConnections || 0) + (newReport.clientsConnected || newReport.outreachSent || 0)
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
      `${city.split(',')[0]} Freight & Supply Chain`,
      `${city.split(',')[0]} Retail SaaS Group`
    ];

    const channels = ['LinkedIn', 'Cold Email', 'Upwork'];

    for (let i = 0; i < count; i++) {
      const comp = companies[i % companies.length] + ` (#${i + 1})`;
      generatedLeads.push({
        id: `lead-dist-${Date.now()}-${i}`,
        name: `Lead Contact ${i + 1}`,
        company: comp,
        city: city,
        industry: industry,
        channel: channels[i % channels.length],
        targetService: 'Custom Web & Mobile App',
        value: `$${(3200 + (i % 4) * 800).toLocaleString()}`,
        status: 'Sourced',
        assignedTo: engineerName,
        assignedEmail:
          engineersList.find((e) => e.id === engineerId)?.email || 'rajputaashu204@gmail.com',
        createdAt: new Date().toISOString().slice(0, 10),
        notes: `Territory dispatch: ${industry} in ${city}. No telecalling.`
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
                  Full Stack Growth Engineer Portal (50% Dev + 50% B2B Growth)
                </div>
              </div>
            </div>

            {/* Back to Main Hub ONLY for Anurag/Admin */}
            {isTL && onNavigateHome && (
              <button
                onClick={onNavigateHome}
                title="Switch back to Classic HRMS / Multi-Portal Hub"
                className="md:hidden text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
              >
                <i className="fa-solid fa-arrow-left mr-1"></i> Hub
              </button>
            )}
          </div>

          {/* Active Profile & Controls */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
            {/* If TL (Anurag): Show profile switcher to inspect all engineers */}
            {isTL ? (
              <div className="flex items-center gap-1.5 bg-slate-100/80 p-1 rounded-xl border border-slate-200 text-xs">
                <span className="text-[10px] font-bold text-slate-500 uppercase px-2">Inspect:</span>
                {engineersList.map((eng) => {
                  const isSelected = selectedEngineer.id === eng.id;
                  const shortName = eng.name.split(' ')[0];
                  return (
                    <button
                      key={eng.id}
                      onClick={() => {
                        setSelectedEngineer(eng);
                        if (showToast) showToast(`Inspecting ${eng.name}`, 'info');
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
            ) : (
              /* Regular Engineer View (Ashvini, Shraddha, Dnyaneshwari, Shital): Strict Lock to Own Identity */
              <div className="flex items-center gap-2 bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span>Growth Engineer:</span>
                <strong className="text-slate-900">{selectedEngineer.name}</strong>
                <span className="font-mono text-slate-400 text-[11px]">({selectedEngineer.id})</span>
              </div>
            )}

            {/* Role Switcher: ONLY for TL Anurag / Admin */}
            {isTL && (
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
                  <span>Engineer View</span>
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
                  <i className="fa-solid fa-crown text-[11px] text-amber-300"></i>
                  <span>TL Command Desk</span>
                </button>
              </div>
            )}

            {/* Return to Classic HRMS Button: ONLY for Anurag/Admin */}
            {isTL && onNavigateHome && (
              <button
                onClick={onNavigateHome}
                className="hidden md:flex items-center gap-2 text-xs font-bold px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900 shadow-2xs transition cursor-pointer"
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
            {/* Tab 1: Dashboard */}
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

            {/* Tab 2: 50/50 Daily Work Tracker */}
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

            {/* Tab 3: Software Dev & Sprint Tasks (Integrated Dev Workspace) */}
            <button
              onClick={() => setActiveSubTab('software')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeSubTab === 'software'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <i
                className={`fa-solid fa-laptop-code ${
                  activeSubTab === 'software' ? 'text-[#00A3C4]' : 'text-slate-400'
                }`}
              ></i>
              <span>Dev Workspace & Tasks</span>
            </button>

            {/* Tab 4: B2B Lead Pipeline (Kanban) */}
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
              <span>B2B Deal Pipeline</span>
            </button>

            {/* Tab 5: Face Attendance & Punch (Strict 9:00 AM) */}
            <button
              onClick={() => setActiveSubTab('attendance')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeSubTab === 'attendance'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <i
                className={`fa-solid fa-camera ${
                  activeSubTab === 'attendance' ? 'text-[#00A3C4]' : 'text-slate-400'
                }`}
              ></i>
              <span>Face Attendance & Punch</span>
            </button>

            {/* Tab 6: Targets & PIP Matrix */}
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

            {/* Tab 7: Shift Schedule & Rules */}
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
              <span>Shift Rules</span>
            </button>

            {/* Tab 8: TL Manager Command (Visible ONLY to Anurag/Admin) */}
            {isTL && userRole === 'admin' && (
              <button
                onClick={() => setActiveSubTab('admin')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  activeSubTab === 'admin'
                    ? 'bg-purple-900 text-white shadow-sm'
                    : 'text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200'
                }`}
              >
                <i className="fa-solid fa-crown text-amber-300"></i>
                <span>TL Manager Command</span>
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
        {/* View 1: Dashboard */}
        {activeSubTab === 'dashboard' && (
          <GrowthDashboard
            currentEngineer={selectedEngineer}
            onNavigateTab={setActiveSubTab}
            eodReports={eodReports}
            leads={leads}
          />
        )}

        {/* View 2: Daily 50/50 Tracker */}
        {activeSubTab === 'tracker' && (
          <DailyWorkTracker
            currentEngineer={selectedEngineer}
            eodReports={eodReports}
            onAddReport={handleAddReport}
            isGrowthTL={isTL}
            showToast={showToast}
          />
        )}

        {/* View 3: Software Dev & Sprint Tasks */}
        {activeSubTab === 'software' && (
          <GrowthSoftwareDevView
            currentEngineer={selectedEngineer}
            currentUser={currentUser}
            showToast={showToast}
          />
        )}

        {/* View 4: B2B Lead Pipeline (Kanban) */}
        {activeSubTab === 'kanban' && (
          <LeadPipelineKanban
            leads={leads}
            onUpdateLeads={setLeads}
            currentEngineer={selectedEngineer}
            isGrowthTL={isTL}
            showToast={showToast}
          />
        )}

        {/* View 5: Face Attendance & Punch (Official Employee Attendance Panel) */}
        {activeSubTab === 'attendance' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-6 animate-fadeIn">
            <div className="mb-4 pb-3 border-b border-slate-100 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                    Shift Punch: 09:00 AM Strict
                  </span>
                  <span className="text-xs text-slate-400">·</span>
                  <span className="text-xs font-bold text-slate-500">
                    {selectedEngineer.name} ({selectedEngineer.id})
                  </span>
                </div>
                <h2 className="text-xl font-black text-slate-900 tracking-tight">
                  Biometric Face Attendance & Punch Terminal
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Camera face verification and GPS geofence punch-in. All attendance records are saved directly to the database.
                </p>
              </div>
            </div>

            <EmployeePanel
              currentUser={currentUser || {
                empId: selectedEngineer.id,
                name: selectedEngineer.name,
                email: selectedEngineer.email,
                role: 'developer',
                department: 'Development',
                shift: 'shift_1'
              }}
              setCurrentUser={setCurrentUser}
              showToast={showToast}
            />
          </div>
        )}

        {/* View 6: Targets & PIP Matrix */}
        {activeSubTab === 'performance' && (
          <TargetPerformanceView currentEngineer={selectedEngineer} />
        )}

        {/* View 7: Shift Schedule & Corporate Rules */}
        {activeSubTab === 'rules' && (
          <div className="max-w-2xl mx-auto">
            <ScheduleAndRulesPanel />
          </div>
        )}

        {/* View 8: Manager Command Desk (ONLY for Anurag/Admin) */}
        {isTL && userRole === 'admin' && activeSubTab === 'admin' && (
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
