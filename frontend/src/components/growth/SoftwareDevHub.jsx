import React, { useState } from 'react';
import { INITIAL_PROJECTS } from './growthState';

export default function SoftwareDevHub({
  currentEngineer,
  tasks = [],
  onUpdateTaskStatus,
  onAddTask,
  showToast
}) {
  const [activeView, setActiveView] = useState('tasks'); // 'tasks' | 'projects' | 'blockers'
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    project: INITIAL_PROJECTS[0],
    priority: 'High',
    dueDate: new Date().toISOString().slice(0, 10),
    description: '',
    commitLink: ''
  });

  // Filter tasks for current engineer
  const myTasks = tasks.filter(
    (t) =>
      t.assignedEmail === currentEngineer.email ||
      t.assignedTo === currentEngineer.name ||
      t.assignedTo.includes(currentEngineer.name.split(' ')[0])
  );

  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) {
      if (showToast) showToast('Please enter a task title', 'error');
      return;
    }

    const created = {
      id: `TSK-DEV-${Date.now().toString().slice(-4)}`,
      title: newTask.title,
      project: newTask.project,
      assignedTo: currentEngineer.name,
      assignedEmail: currentEngineer.email,
      priority: newTask.priority,
      status: 'In Progress',
      commitLink: newTask.commitLink || '',
      dueDate: newTask.dueDate,
      description: newTask.description || 'Sprint task logged by Growth Engineer.'
    };

    if (onAddTask) onAddTask(created);
    setShowAddTaskModal(false);
    setNewTask({
      title: '',
      project: INITIAL_PROJECTS[0],
      priority: 'High',
      dueDate: new Date().toISOString().slice(0, 10),
      description: '',
      commitLink: ''
    });
    if (showToast) showToast('New dev sprint task added successfully', 'success');
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'High':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Medium':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Completed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'In Progress':
        return 'bg-cyan-50 text-cyan-800 border-cyan-200';
      case 'Under Review':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-300';
    }
  };

  const projectsMetadata = [
    {
      name: 'NovaTax (US Tax & Compliance Engine)',
      tag: 'FinTech / SaaS',
      stack: 'React 18, Node.js, Express, Stripe API, MongoDB',
      leadEng: 'Ashvini Rajput',
      repo: 'https://github.com/aparaitech-org/novatax-core',
      activeSprint: 'Sprint 14: State Sales Tax Auto-Calculation & PDF Invoice Generator',
      blockersCount: 0
    },
    {
      name: 'BlastBee (B2B Email & Outreach Automation)',
      tag: 'B2B Growth / MarTech',
      stack: 'React, Node.js, Redis, BullMQ, Google Workspace API',
      leadEng: 'Shraddha Dhepe',
      repo: 'https://github.com/aparaitech-org/blastbee',
      activeSprint: 'Sprint 9: Distributed SMTP Worker Queue with Warmup Scheduling',
      blockersCount: 1
    },
    {
      name: 'NexaAI (Custom Autonomous AI Agents)',
      tag: 'GenAI / Document Processing',
      stack: 'Python, Fastify, LangChain, Gemini 1.5, MongoDB',
      leadEng: 'Dnyaneshwari Dandagawhal',
      repo: 'https://github.com/aparaitech-org/nexa-ai-agent',
      activeSprint: 'Sprint 7: High-Accuracy Multi-Page Medical Lab Test OCR Extraction',
      blockersCount: 1
    },
    {
      name: 'Aparaitech Client Portal & Webhooks',
      tag: 'Internal Systems / Portal',
      stack: 'React, Redux, Node.js, WebSockets, MongoDB Atlas',
      leadEng: 'Shital Bhade',
      repo: 'https://github.com/aparaitech-org/client-portal',
      activeSprint: 'Sprint 12: Real-time Discovery Call Webhooks & Lead Relaying',
      blockersCount: 0
    }
  ];

  return (
    <div className="space-y-8 animate-fade-in font-sans">
      {/* Header Banner */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-900 text-white flex items-center gap-1.5">
              <i className="fa-solid fa-code text-[#00A3C4]"></i>
              50% Software Engineering Hub
            </span>
            <span className="text-xs text-slate-400">·</span>
            <span className="text-xs font-bold text-slate-500">Morning Shift: 09:00 AM &ndash; 01:00 PM</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Software Development Workspace
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl font-medium">
            Manage your assigned engineering sprint tasks, commit code to GitHub before 1:00 PM, and maintain core product architecture.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAddTaskModal(true)}
            className="px-5 py-3 bg-[#0a192f] hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-xs hover:shadow-md transition active:scale-95 flex items-center gap-2 cursor-pointer"
          >
            <i className="fa-solid fa-plus text-[#00A3C4]"></i>
            <span>+ New Dev Task</span>
          </button>
        </div>
      </div>

      {/* Sub Navigation Bar */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        <button
          onClick={() => setActiveView('tasks')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
            activeView === 'tasks'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <i className="fa-solid fa-list-check text-cyan-400"></i>
          <span>My Sprint Tasks ({myTasks.length})</span>
        </button>

        <button
          onClick={() => setActiveView('projects')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
            activeView === 'projects'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <i className="fa-solid fa-cubes text-cyan-400"></i>
          <span>Core Projects & Architecture</span>
        </button>

        <button
          onClick={() => setActiveView('blockers')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
            activeView === 'blockers'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <i className="fa-solid fa-triangle-exclamation text-amber-500"></i>
          <span>Technical Blockers</span>
        </button>
      </div>

      {/* View 1: My Sprint Tasks */}
      {activeView === 'tasks' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {myTasks.map((task) => (
              <div
                key={task.id}
                className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-mono font-bold text-slate-500">{task.id}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getPriorityBadge(task.priority)}`}>
                      {task.priority} Priority
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 leading-snug mb-2">{task.title}</h3>

                  <div className="flex items-center gap-2 text-xs font-semibold text-cyan-800 bg-cyan-50/70 px-2.5 py-1 rounded-lg w-fit mb-3">
                    <i className="fa-solid fa-folder-tree text-cyan-600"></i>
                    <span>{task.project.split('(')[0]}</span>
                  </div>

                  <p className="text-xs text-slate-600 mb-4 line-clamp-3 leading-relaxed">
                    {task.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">Due Date:</span>
                    <span className="font-bold text-slate-700 font-mono">{task.dueDate}</span>
                  </div>

                  {task.commitLink ? (
                    <div className="flex items-center justify-between text-xs bg-slate-50 p-2 rounded-lg border border-slate-200/60">
                      <span className="text-slate-500 font-medium flex items-center gap-1.5">
                        <i className="fa-brands fa-github text-slate-800"></i> Commit:
                      </span>
                      <a
                        href={task.commitLink}
                        target="_blank"
                        rel="noreferrer"
                        className="font-mono font-bold text-cyan-700 hover:underline truncate max-w-[150px]"
                      >
                        {task.commitLink.split('/').pop()}
                      </a>
                    </div>
                  ) : (
                    <div className="text-[11px] text-amber-700 bg-amber-50 p-2 rounded-lg border border-amber-200 font-medium">
                      ⚠️ No commit linked yet. Mandatory commit before 1:00 PM.
                    </div>
                  )}

                  {/* Status Dropdown */}
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs font-semibold text-slate-500">Status:</span>
                    <select
                      value={task.status}
                      onChange={(e) => {
                        if (onUpdateTaskStatus) onUpdateTaskStatus(task.id, e.target.value);
                        if (showToast) showToast(`Task updated to ${e.target.value}`, 'success');
                      }}
                      className={`text-xs font-bold px-2.5 py-1 rounded-lg border cursor-pointer ${getStatusBadge(task.status)}`}
                    >
                      <option value="To Do">To Do</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {myTasks.length === 0 && (
            <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center">
              <i className="fa-solid fa-code text-4xl text-slate-300 mb-3"></i>
              <h4 className="text-base font-bold text-slate-800">No active dev tasks assigned</h4>
              <p className="text-xs text-slate-500 mt-1">Click "+ New Dev Task" above to add your morning sprint item.</p>
            </div>
          )}
        </div>
      )}

      {/* View 2: Core Projects & Architecture */}
      {activeView === 'projects' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {projectsMetadata.map((proj, idx) => (
            <div key={idx} className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-cyan-800 bg-cyan-50 px-2.5 py-1 rounded-full border border-cyan-200">
                  {proj.tag}
                </span>
                <a
                  href={proj.repo}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1.5"
                >
                  <i className="fa-brands fa-github text-slate-800"></i>
                  <span>Repository</span>
                </a>
              </div>

              <div>
                <h3 className="text-lg font-black text-slate-900">{proj.name}</h3>
                <p className="text-xs text-slate-500 mt-1 font-mono font-medium">Stack: {proj.stack}</p>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/70">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Active Sprint Objective
                </div>
                <div className="text-xs font-semibold text-slate-800">{proj.activeSprint}</div>
              </div>

              <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                <span className="text-slate-500">Lead Engineer: <strong className="text-slate-700">{proj.leadEng}</strong></span>
                <span className={`font-bold ${proj.blockersCount > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                  {proj.blockersCount > 0 ? `⚠️ ${proj.blockersCount} Blocker` : '✅ All Systems Normal'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* View 3: Technical Blockers Log */}
      {activeView === 'blockers' && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-black text-slate-900">Sprint Technical Blockers</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Log blockers requiring TL Anurag or teammate assistance. Blockers are reviewed during standup.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/50 flex items-start gap-3">
              <i className="fa-solid fa-triangle-exclamation text-amber-600 mt-1"></i>
              <div className="text-xs space-y-1">
                <div className="font-bold text-slate-900">LangChain prompt context length exceeded on 12-page medical reports</div>
                <div className="text-slate-600">Project: NexaAI · Reported by: Dnyaneshwari Dandagawhal · Solution: Implementing chunked Map-Reduce pipeline.</div>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-3">
              <i className="fa-solid fa-check-circle text-emerald-600 mt-1"></i>
              <div className="text-xs space-y-1">
                <div className="font-bold text-slate-900">Resolved: SMTP rate limits on secondary Gmail pool</div>
                <div className="text-slate-600">Project: BlastBee · Reported by: Shraddha Dhepe · Migrated to SendGrid API with dedicated IP pool.</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add New Dev Task */}
      {showAddTaskModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl p-6 sm:p-8 animate-scale-up">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <i className="fa-solid fa-code text-[#00A3C4]"></i>
                Add Sprint Dev Task
              </h3>
              <button
                onClick={() => setShowAddTaskModal(false)}
                className="w-8 h-8 rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="mt-5 space-y-4 text-xs font-semibold text-slate-700">
              <div>
                <label className="block text-slate-600 mb-1">Task Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Implement webhook signature verification"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-cyan-500 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Project *</label>
                  <select
                    value={newTask.project}
                    onChange={(e) => setNewTask({ ...newTask, project: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-cyan-500 font-medium"
                  >
                    {INITIAL_PROJECTS.map((p, i) => (
                      <option key={i} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 mb-1">Priority</label>
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-cyan-500 font-medium"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Due Date</label>
                <input
                  type="date"
                  value={newTask.dueDate}
                  onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-cyan-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1">GitHub Commit URL (Optional)</label>
                <input
                  type="url"
                  placeholder="https://github.com/aparaitech-org/.../commit/..."
                  value={newTask.commitLink}
                  onChange={(e) => setNewTask({ ...newTask, commitLink: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-cyan-500 font-medium font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Task Description</label>
                <textarea
                  rows="3"
                  placeholder="Brief description of requirements, architecture, and expected output."
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-cyan-500 font-medium resize-none"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddTaskModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer shadow-xs"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
