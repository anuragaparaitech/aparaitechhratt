import React, { useState, useEffect } from 'react';
import {
  GROWTH_ENGINEERS,
  GROWTH_TEAM_LEAD,
  INITIAL_LEADS,
  INITIAL_EOD_REPORTS,
  INITIAL_GROWTH_TASKS,
  INITIAL_CLIENT_CONNECTIONS
} from './growthState';
import GrowthDashboard from './GrowthDashboard';
import DailyWorkTracker from './DailyWorkTracker';
import LeadPipelineKanban from './LeadPipelineKanban';
import TargetPerformanceView from './TargetPerformanceView';
import ScheduleAndRulesPanel from './ScheduleAndRulesPanel';
import GrowthAdminManagerView from './GrowthAdminManagerView';
import SoftwareDevHub from './SoftwareDevHub';
import ClientConnectionsAndLeads from './ClientConnectionsAndLeads';

export default function GrowthEngineerPortal({
  currentUser,
  onNavigateHome,
  showToast
}) {
  // Check if current user is Anurag Nand (Team Leader of Growth Team) or Super Admin
  const isTL = Boolean(
    currentUser?.role === 'admin' ||
    currentUser?.email?.toLowerCase().trim() === 'anunand2004@gmail.com' ||
    String(currentUser?.empId).trim() === '7017' ||
    String(currentUser?.empId).trim() === 'AP7017'
  );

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

  // User role: ONLY Anurag/Admin can be 'admin' (TL Manager View).
  // Ashvini is strictly a Growth Engineer with ZERO senior rights or manager access.
  const [userRole, setUserRole] = useState(isTL ? 'admin' : 'engineer');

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

  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('aparaitech_growth_tasks');
    return saved ? JSON.parse(saved) : INITIAL_GROWTH_TASKS;
  });

  const [connections, setConnections] = useState(() => {
    const saved = localStorage.getItem('aparaitech_growth_client_connections');
    return saved ? JSON.parse(saved) : INITIAL_CLIENT_CONNECTIONS;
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

  useEffect(() => {
    localStorage.setItem('aparaitech_growth_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('aparaitech_growth_client_connections', JSON.stringify(connections));
  }, [connections]);

  // Handler for adding a new Dev Task
  const handleAddTask = (newTask) => {
    setTasks((prev) => [newTask, ...prev]);
  };

  // Handler for updating a Dev Task status
  const handleUpdateTaskStatus = (taskId, newStatus) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
    );
  };

  // Handler for adding a Client Connection
  const handleAddConnection = (newConn) => {
    setConnections((prev) => [newConn, ...prev]);
    // Increment connection counter for current engineer
    setEngineersList((prev) =>
      prev.map((eng) =>
        eng.id === selectedEngineer.id ? { ...eng, todayConnections: (eng.todayConnections || 0) + 1 } : eng
      )
    );
    setSelectedEngineer((prev) => ({ ...prev, todayConnections: (prev.todayConnections || 0) + 1 }));
  };

  // Handler for adding a new Sourced Lead
  const handleAddLead = (newLead) => {
    setLeads((prev) => [newLead, ...prev]);
    setEngineersList((prev) =>
      prev.map((eng) =>
        eng.id === selectedEngineer.id ? { ...eng, todayLeads: (eng.todayLeads || 0) + 1 } : eng
      )
    );
    setSelectedEngineer((prev) => ({ ...prev, todayLeads: (prev.todayLeads || 0) + 1 }));
  };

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
            todayOutreach: (eng.todayOutreach || 0) + (newReport.outreachSent || 0)
          };
        }
        return eng;
      })
    );

    if (selectedEngineer.id === newReport.engineerId) {
      setSelectedEngineer((prev) => ({
        ...prev,
        todayCommits: (prev.todayCommits || 0) + 1,
        todayLeads: (prev.todayLeads || 0) + (newReport.leadsSourced || 0),
        todayOutreach: (prev.todayOutreach || 0) + (newReport.outreachSent || 0)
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

  // Effective engineer to display
  const effectiveEngineer = isTL ? selectedEngineer : findMatchingEngineer();

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-800 font-sans pb-16">
      {/* ============================================================ */}
      {/* Top Application Bar (Corporate Infosys/AWS Light Theme) */}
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
                  Full Stack Growth Engineer Portal (50% Dev + 50% Lead Generation)
                </div>
              </div>
            </div>

            {/* Back button visible ONLY to Anurag / Admin */}
            {isTL && onNavigateHome && (
              <button
                onClick={onNavigateHome}
                title="Switch back to Classic HRMS & Attendance"
                className="md:hidden text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
              >
                <i className="fa-solid fa-arrow-left mr-1"></i> Hub
              </button>
            )}
          </div>

          {/* Active Profile & Role Badges */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
            {/* If Anurag (TL): Show team engineer selector so TL can review Ashvini, Shraddha, Dnyaneshwari, Shital */}
            {isTL ? (
              <div className="flex items-center gap-1.5 bg-slate-100/90 p-1 rounded-xl border border-slate-200 text-xs">
                <span className="text-[10px] font-bold text-slate-500 uppercase px-2 flex items-center gap-1">
                  <i className="fa-solid fa-crown text-amber-500"></i>
                  TL Inspect:
                </span>
                {engineersList.map((eng) => {
                  const isSelected = effectiveEngineer.id === eng.id;
                  const shortName = eng.name.split(' ')[0];
                  return (
                    <button
                      key={eng.id}
                      onClick={() => {
                        setSelectedEngineer(eng);
                        if (showToast) showToast(`Inspecting Growth Engineer: ${eng.name}`, 'info');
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
              /* If Growth Engineer (Ashvini, Shraddha, Dnyaneshwari, Shital): Standard profile badge (NO switching, NO extra privileges) */
              <div className="flex items-center gap-2 bg-slate-100 px-3.5 py-1.5 rounded-xl border border-slate-200/80 text-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span className="font-bold text-slate-800">{effectiveEngineer.name}</span>
                <span className="text-slate-400">·</span>
                <span className="text-[11px] font-semibold text-cyan-800 font-mono">{effectiveEngineer.id}</span>
                <span className="text-[10px] font-bold uppercase bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded">
                  Growth Engineer
                </span>
              </div>
            )}

            {/* TL Badge or Return Button (ONLY for Anurag/Admin) */}
            {isTL && (
              <>
                <div className="flex items-center gap-1.5 bg-[#0a192f] text-white px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-700 shadow-2xs">
                  <i className="fa-solid fa-user-shield text-[#00A3C4]"></i>
                  <span>TL: Anurag Nand</span>
                </div>

                {onNavigateHome && (
                  <button
                    onClick={onNavigateHome}
                    className="hidden md:flex items-center gap-2 text-xs font-bold px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900 shadow-2xs transition cursor-pointer"
                  >
                    <i className="fa-solid fa-arrow-left text-[11px]"></i>
                    <span>Classic Portal Hub</span>
                  </button>
                )}
              </>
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
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <i className={`fa-solid fa-gauge-high ${activeSubTab === 'dashboard' ? 'text-[#00A3C4]' : 'text-slate-400'}`}></i>
              <span>Dashboard</span>
            </button>

            {/* Tab 2: Software Dev Hub */}
            <button
              onClick={() => setActiveSubTab('devHub')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeSubTab === 'devHub'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <i className={`fa-solid fa-laptop-code ${activeSubTab === 'devHub' ? 'text-[#00A3C4]' : 'text-slate-400'}`}></i>
              <span>Software Dev Hub</span>
            </button>

            {/* Tab 3: Client Connections & Leads (Partial BDA / Growth Outreach) */}
            <button
              onClick={() => setActiveSubTab('connections')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeSubTab === 'connections'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <i className={`fa-solid fa-handshake ${activeSubTab === 'connections' ? 'text-[#00A3C4]' : 'text-slate-400'}`}></i>
              <span>Client Connections & Leads</span>
            </button>

            {/* Tab 4: B2B Deal Pipeline (Kanban) */}
            <button
              onClick={() => setActiveSubTab('kanban')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeSubTab === 'kanban'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <i className={`fa-solid fa-network-wired ${activeSubTab === 'kanban' ? 'text-[#00A3C4]' : 'text-slate-400'}`}></i>
              <span>B2B Deal Pipeline</span>
            </button>

            {/* Tab 5: 50/50 Daily Work Tracker */}
            <button
              onClick={() => setActiveSubTab('tracker')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeSubTab === 'tracker'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <i className={`fa-solid fa-clipboard-check ${activeSubTab === 'tracker' ? 'text-[#00A3C4]' : 'text-slate-400'}`}></i>
              <span>50/50 EOD Tracker</span>
            </button>

            {/* Tab 6: Targets & Rules */}
            <button
              onClick={() => setActiveSubTab('targets')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeSubTab === 'targets'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <i className={`fa-solid fa-crosshairs ${activeSubTab === 'targets' ? 'text-[#00A3C4]' : 'text-slate-400'}`}></i>
              <span>Targets & Governance</span>
            </button>

            {/* Tab 7: TL Command Desk (ONLY visible to Anurag / Admin) */}
            {isTL && (
              <button
                onClick={() => setActiveSubTab('admin')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  activeSubTab === 'admin'
                    ? 'bg-[#00A3C4] text-white shadow-xs'
                    : 'text-cyan-800 bg-cyan-50/70 hover:bg-cyan-100/80 border border-cyan-200'
                }`}
              >
                <i className="fa-solid fa-crown text-amber-500"></i>
                <span>TL Command Desk</span>
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* ============================================================ */}
      {/* Main Body Content Pane */}
      {/* ============================================================ */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 mt-8">
        {/* Tab 1: Dashboard View */}
        {activeSubTab === 'dashboard' && (
          <GrowthDashboard
            currentEngineer={effectiveEngineer}
            onNavigateTab={setActiveSubTab}
            eodReports={eodReports}
            leads={leads}
          />
        )}

        {/* Tab 2: Software Dev Hub */}
        {activeSubTab === 'devHub' && (
          <SoftwareDevHub
            currentEngineer={effectiveEngineer}
            tasks={tasks}
            onAddTask={handleAddTask}
            onUpdateTaskStatus={handleUpdateTaskStatus}
            showToast={showToast}
          />
        )}

        {/* Tab 3: Client Connections & Leads (Partial BDA without calling) */}
        {activeSubTab === 'connections' && (
          <ClientConnectionsAndLeads
            currentEngineer={effectiveEngineer}
            connections={connections}
            leads={leads}
            onAddConnection={handleAddConnection}
            onAddLead={handleAddLead}
            showToast={showToast}
          />
        )}

        {/* Tab 4: B2B Deal Pipeline (Kanban Board) */}
        {activeSubTab === 'kanban' && (
          <LeadPipelineKanban
            currentEngineer={effectiveEngineer}
            leads={leads}
            setLeads={setLeads}
            showToast={showToast}
          />
        )}

        {/* Tab 5: 50/50 Daily Work Tracker */}
        {activeSubTab === 'tracker' && (
          <DailyWorkTracker
            currentEngineer={effectiveEngineer}
            eodReports={eodReports}
            onAddReport={handleAddReport}
            showToast={showToast}
          />
        )}

        {/* Tab 6: Targets & Governance */}
        {activeSubTab === 'targets' && (
          <TargetPerformanceView
            currentEngineer={effectiveEngineer}
          />
        )}

        {/* Tab 7: TL Command Desk (ONLY for Anurag / Admin) */}
        {isTL && activeSubTab === 'admin' && (
          <GrowthAdminManagerView
            engineers={engineersList}
            eodReports={eodReports}
            leads={leads}
            onApproveReport={handleApproveReport}
            onDistributeLeads={handleDistributeLeads}
            showToast={showToast}
          />
        )}
      </main>
    </div>
  );
}
