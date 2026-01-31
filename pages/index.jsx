import { useState } from 'react';

const initialData = {
  projects: [
    { name: "Seen", status: "Active", phase: "Development", priority: "High", nextMilestone: "Q1 2026 Soft Launch", milestoneDate: "2026-03-31", notes: "Mental health platform" },
    { name: "GOOS", status: "Active", phase: "Pre-launch", priority: "High", nextMilestone: "Field Lab Launch", milestoneDate: "2026-02-01", notes: "Digital companion for young men with cancer" },
    { name: "Billy", status: "Active", phase: "Prototype", priority: "Medium", nextMilestone: "Voice-first MVP", milestoneDate: "", notes: "Storytelling companion for Tony" },
    { name: "AI Games Hackathon", status: "Active", phase: "Planning", priority: "High", nextMilestone: "Partnership finalized", milestoneDate: "", notes: "Techleap collaboration - Yasmine project" },
    { name: "Red About Now", status: "Ongoing", phase: "Operations", priority: "Medium", nextMilestone: "", milestoneDate: "", notes: "Consultancy operations" },
  ],
  timeLog: [
    { date: "2025-01-30", project: "GOOS", hours: 3, description: "Onboarding flow wireframes" },
    { date: "2025-01-30", project: "Seen", hours: 2, description: "API integration testing" },
    { date: "2025-01-29", project: "AI Games Hackathon", hours: 1.5, description: "Partnership proposal draft" },
    { date: "2025-01-28", project: "Billy", hours: 2, description: "Voice interaction prototyping" },
    { date: "2025-01-27", project: "GOOS", hours: 4, description: "User research synthesis" },
    { date: "2025-01-26", project: "Seen", hours: 3, description: "Dashboard component build" },
  ],
  actions: [
    { task: "Finalize Davinia proposal", project: "AI Games Hackathon", priority: "High", dueDate: "2025-02-03", status: "Open" },
    { task: "Review onboarding copy", project: "GOOS", priority: "High", dueDate: "2025-02-01", status: "In Progress" },
    { task: "Schedule Field Lab walkthrough", project: "GOOS", priority: "Medium", dueDate: "", status: "Open" },
    { task: "Voice API research", project: "Billy", priority: "Medium", dueDate: "", status: "Open" },
    { task: "Prepare beta tester guide", project: "Seen", priority: "High", dueDate: "2025-02-05", status: "Open" },
    { task: "Analytics integration", project: "Seen", priority: "Medium", dueDate: "", status: "Open" },
    { task: "Website redesign launch", project: "Red About Now", priority: "High", dueDate: "2025-01-20", status: "Done" },
    { task: "Initial wireframes", project: "GOOS", priority: "High", dueDate: "2025-01-25", status: "Done" },
  ]
};

const colors = {
  bg: '#0a0a0a',
  cardBg: '#111111',
  border: '#222222',
  borderLight: '#1a1a1a',
  text: '#e0e0e0',
  textMuted: '#888888',
  textDim: '#666666',
  textFaint: '#555555',
  textVeryFaint: '#444444',
  white: '#ffffff',
  green: '#4ade80',
  yellow: '#fbbf24',
  blue: '#3b82f6',
};

export default function Tracker() {
  const [data] = useState(initialData);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedProject, setSelectedProject] = useState(null);
  const [showArchived, setShowArchived] = useState(false);

  const visibleProjects = data.projects.filter(p => showArchived || p.status !== 'Archived');
  const archivedCount = data.projects.filter(p => p.status === 'Archived').length;
  const activeProjects = data.projects.filter(p => p.status === 'Active').length;
  const totalHours = data.timeLog.reduce((sum, t) => sum + (t.hours || 0), 0);
  const openActions = data.actions.filter(a => a.status === 'Open' || a.status === 'In Progress').length;
  const completedActions = data.actions.filter(a => a.status === 'Done').length;
  const weekHours = data.timeLog.reduce((sum, t) => sum + (t.hours || 0), 0);

  const projectTime = (name) => data.timeLog.filter(t => t.project === name);
  const projectActions = (name) => data.actions.filter(a => a.project === name);
  const projectHours = (name) => projectTime(name).reduce((sum, t) => sum + t.hours, 0);

  const exportToCSV = () => {
    const projectsCSV = 'Name,Status,Phase,Priority,Next Milestone,Milestone Date,Notes\n' +
      data.projects.map(p => `"${p.name}","${p.status}","${p.phase}","${p.priority}","${p.nextMilestone}","${p.milestoneDate}","${p.notes}"`).join('\n');
    const timeCSV = 'Date,Project,Hours,Description\n' +
      data.timeLog.map(t => `"${t.date}","${t.project}",${t.hours},"${t.description}"`).join('\n');
    const actionsCSV = 'Task,Project,Priority,Due Date,Status\n' +
      data.actions.map(a => `"${a.task}","${a.project}","${a.priority}","${a.dueDate}","${a.status}"`).join('\n');
    const fullCSV = `PROJECTS\n${projectsCSV}\n\nTIME LOG\n${timeCSV}\n\nACTIONS\n${actionsCSV}`;
    const blob = new Blob([fullCSV], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tracker-export-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const StatBox = ({ value, label, onClick }) => (
    <div 
      onClick={onClick}
      style={{ 
        background: colors.cardBg, 
        border: `1px solid ${colors.border}`, 
        padding: '20px', 
        textAlign: 'center',
        cursor: onClick ? 'pointer' : 'default'
      }}
    >
      <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '32px', fontWeight: 700, color: colors.white }}>{value}</div>
      <div style={{ fontSize: '11px', textTransform: 'uppercase', marginTop: '8px', color: colors.textDim }}>{label}</div>
    </div>
  );

  const getStatusColor = (status) => {
    if (status === 'Active' || status === 'Done') return colors.green;
    if (status === 'Ongoing' || status === 'In Progress') return colors.yellow;
    if (status === 'Open') return colors.blue;
    if (status === 'Archived') return colors.textVeryFaint;
    return colors.textMuted;
  };

  // Project Detail View
  if (selectedProject) {
    const project = data.projects.find(p => p.name === selectedProject);
    const times = projectTime(selectedProject);
    const actions = projectActions(selectedProject);
    const hours = projectHours(selectedProject);

    return (
      <div style={{ minHeight: '100vh', background: colors.bg, color: colors.text, fontFamily: 'Space Grotesk, sans-serif', padding: '24px' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <button 
            onClick={() => setSelectedProject(null)}
            style={{ background: 'none', border: 'none', color: colors.textDim, cursor: 'pointer', marginBottom: '24px', fontSize: '14px' }}
          >
            ← Back to projects
          </button>

          <header style={{ marginBottom: '32px', paddingBottom: '24px', borderBottom: `1px solid ${colors.border}`, borderLeft: `4px solid ${getStatusColor(project.status)}`, paddingLeft: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '8px' }}>
              <h1 style={{ fontSize: '28px', fontWeight: 700, color: colors.white, margin: 0 }}>{project.name}</h1>
              <span style={{ fontSize: '11px', textTransform: 'uppercase', padding: '4px 10px', background: colors.border, color: colors.textMuted, fontFamily: 'JetBrains Mono, monospace' }}>{project.status}</span>
            </div>
            <p style={{ color: colors.textMuted, margin: '8px 0' }}>{project.notes}</p>
            <div style={{ display: 'flex', gap: '24px', marginTop: '16px', fontSize: '14px' }}>
              <span style={{ color: colors.textDim }}>Phase: <span style={{ color: colors.white }}>{project.phase}</span></span>
              <span style={{ color: colors.textDim }}>Priority: <span style={{ color: colors.white }}>{project.priority}</span></span>
            </div>
            {project.nextMilestone && (
              <div style={{ marginTop: '16px', padding: '16px', background: colors.cardBg, border: `1px solid ${colors.border}` }}>
                <span style={{ color: colors.green, fontSize: '12px', fontFamily: 'JetBrains Mono, monospace', textTransform: 'uppercase' }}>Next Milestone</span>
                <p style={{ color: colors.white, marginTop: '4px' }}>{project.nextMilestone}</p>
                {project.milestoneDate && <p style={{ color: colors.textDim, fontSize: '13px', fontFamily: 'JetBrains Mono, monospace', marginTop: '4px' }}>{project.milestoneDate}</p>}
              </div>
            )}
          </header>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '32px' }}>
            <StatBox value={hours.toFixed(1)} label="Hours Logged" />
            <StatBox value={actions.filter(a => a.status !== 'Done').length} label="Open Actions" />
            <StatBox value={times.length} label="Time Entries" />
          </div>

          <div style={{ marginBottom: '32px' }}>
            <h2 style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px', color: colors.textDim, marginBottom: '16px' }}>Actions</h2>
            {actions.length === 0 ? (
              <p style={{ color: colors.textVeryFaint, textAlign: 'center', padding: '32px' }}>No actions yet</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {actions.map((action, i) => (
                  <div key={i} style={{ background: colors.cardBg, border: `1px solid ${colors.border}`, borderLeft: `3px solid ${getStatusColor(action.status)}`, padding: '16px', opacity: action.status === 'Done' ? 0.6 : 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span style={{ fontWeight: 500, color: colors.white }}>{action.task}</span>
                      <span style={{ fontSize: '11px', textTransform: 'uppercase', fontFamily: 'JetBrains Mono, monospace', color: getStatusColor(action.status) }}>{action.status}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: colors.textDim }}>
                      <span>{action.priority}</span>
                      {action.dueDate && <span>Due: {action.dueDate}</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h2 style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px', color: colors.textDim, marginBottom: '16px' }}>Time Log</h2>
            {times.length === 0 ? (
              <p style={{ color: colors.textVeryFaint, textAlign: 'center', padding: '32px' }}>No time logged yet</p>
            ) : (
              <div>
                {times.slice().reverse().map((entry, i) => (
                  <div key={i} style={{ display: 'grid', gridTemplateColumns: '100px 1fr 60px', gap: '16px', padding: '12px 0', borderBottom: `1px solid ${colors.borderLight}`, fontSize: '14px' }}>
                    <span style={{ fontFamily: 'JetBrains Mono, monospace', color: colors.textDim }}>{entry.date}</span>
                    <span style={{ color: colors.text }}>{entry.description}</span>
                    <span style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', color: colors.green }}>{entry.hours}h</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Main View
  return (
    <div style={{ minHeight: '100vh', background: colors.bg, color: colors.text, fontFamily: 'Space Grotesk, sans-serif', padding: '24px' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', paddingBottom: '20px', borderBottom: `1px solid ${colors.border}` }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '16px' }}>
            <h1 style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '28px', fontWeight: 700, color: colors.white, margin: 0 }}>TRACKER</h1>
            <span style={{ fontSize: '14px', color: colors.textDim, fontFamily: 'JetBrains Mono, monospace' }}>Bas × Claude</span>
          </div>
          <button 
            onClick={exportToCSV}
            style={{ padding: '10px 16px', fontSize: '11px', fontFamily: 'JetBrains Mono, monospace', textTransform: 'uppercase', border: `1px solid ${colors.border}`, background: 'none', color: colors.textMuted, cursor: 'pointer' }}
          >
            Export CSV
          </button>
        </header>

        <nav style={{ display: 'flex', gap: '8px', marginBottom: '32px' }}>
          {['dashboard', 'projects', 'time', 'actions'].map(tab => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{ 
                padding: '10px 20px', 
                fontFamily: 'JetBrains Mono, monospace', 
                fontSize: '12px', 
                textTransform: 'uppercase',
                border: `1px solid ${activeTab === tab ? colors.white : colors.border}`,
                background: activeTab === tab ? colors.white : 'transparent',
                color: activeTab === tab ? colors.bg : colors.textMuted,
                cursor: 'pointer'
              }}
            >
              {tab}
            </button>
          ))}
        </nav>

        {activeTab === 'dashboard' && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '40px' }}>
              <StatBox value={data.projects.length} label="Projects" onClick={() => setActiveTab('projects')} />
              <StatBox value={activeProjects} label="Active" onClick={() => setActiveTab('projects')} />
              <StatBox value={totalHours.toFixed(1)} label="Total Hours" onClick={() => setActiveTab('time')} />
              <StatBox value={weekHours.toFixed(1)} label="This Week" onClick={() => setActiveTab('time')} />
              <StatBox value={openActions} label="Open" onClick={() => setActiveTab('actions')} />
              <StatBox value={completedActions} label="Done" onClick={() => setActiveTab('actions')} />
            </div>

            <h2 style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px', color: colors.textDim, marginBottom: '16px' }}>Recent Activity</h2>
            <div>
              {data.timeLog.slice().reverse().map((entry, i) => (
                <div 
                  key={i} 
                  onClick={() => setSelectedProject(entry.project)}
                  style={{ display: 'grid', gridTemplateColumns: '140px 1fr 60px', gap: '16px', padding: '12px 8px', borderBottom: `1px solid ${colors.borderLight}`, fontSize: '14px', cursor: 'pointer' }}
                >
                  <span style={{ fontWeight: 600, color: colors.white }}>{entry.project}</span>
                  <span style={{ color: colors.textMuted }}>{entry.description}</span>
                  <span style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', color: colors.green }}>{entry.hours}h</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'projects' && (
          <div>
            {archivedCount > 0 && (
              <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => setShowArchived(!showArchived)}
                  style={{ 
                    background: 'none', 
                    border: `1px solid ${colors.border}`, 
                    color: colors.textDim, 
                    padding: '8px 12px', 
                    fontSize: '12px', 
                    fontFamily: 'JetBrains Mono, monospace',
                    cursor: 'pointer'
                  }}
                >
                  {showArchived ? 'Hide' : 'Show'} archived ({archivedCount})
                </button>
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {visibleProjects.map((project, i) => (
              <div 
                key={i} 
                onClick={() => setSelectedProject(project.name)}
                style={{ 
                  background: colors.cardBg, 
                  border: `1px solid ${colors.border}`, 
                  borderLeft: `3px solid ${getStatusColor(project.status)}`, 
                  padding: '24px', 
                  cursor: 'pointer',
                  opacity: project.status === 'Archived' ? 0.5 : 1
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <h3 style={{ fontSize: '18px', fontWeight: 600, color: colors.white, margin: 0 }}>{project.name}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '12px', color: colors.textDim, fontFamily: 'JetBrains Mono, monospace' }}>{projectHours(project.name).toFixed(1)}h</span>
                    <span style={{ fontSize: '12px', color: colors.textDim, fontFamily: 'JetBrains Mono, monospace' }}>{projectActions(project.name).filter(a => a.status !== 'Done').length} actions</span>
                    <span style={{ fontSize: '11px', textTransform: 'uppercase', padding: '4px 10px', background: colors.border, color: colors.textMuted, fontFamily: 'JetBrains Mono, monospace' }}>{project.status}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: colors.textDim, marginBottom: '12px' }}>
                  <span>{project.phase}</span>
                  <span>{project.priority}</span>
                </div>
                {project.nextMilestone && (
                  <div style={{ fontSize: '13px', color: colors.textMuted, marginBottom: '8px' }}>
                    <span style={{ color: colors.green }}>Next:</span> {project.nextMilestone}
                    {project.milestoneDate && <span style={{ marginLeft: '8px', color: colors.textDim, fontFamily: 'JetBrains Mono, monospace' }}>{project.milestoneDate}</span>}
                  </div>
                )}
                {project.notes && <p style={{ fontSize: '13px', color: colors.textFaint, fontStyle: 'italic', margin: 0 }}>{project.notes}</p>}
              </div>
            ))}
          </div>
          </div>
        )}

        {activeTab === 'time' && (
          <div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${colors.border}` }}>
                  {['Date', 'Project', 'Hours', 'Description'].map(h => (
                    <th key={h} style={{ textAlign: 'left', fontSize: '11px', textTransform: 'uppercase', color: colors.textDim, fontFamily: 'JetBrains Mono, monospace', padding: '12px 16px' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.timeLog.slice().reverse().map((entry, i) => (
                  <tr key={i} onClick={() => setSelectedProject(entry.project)} style={{ borderBottom: `1px solid ${colors.borderLight}`, cursor: 'pointer' }}>
                    <td style={{ padding: '16px', fontSize: '14px', fontFamily: 'JetBrains Mono, monospace', color: colors.text }}>{entry.date}</td>
                    <td style={{ padding: '16px', fontSize: '14px', fontWeight: 600, color: colors.white }}>{entry.project}</td>
                    <td style={{ padding: '16px', fontSize: '14px', fontFamily: 'JetBrains Mono, monospace', color: colors.green }}>{entry.hours}</td>
                    <td style={{ padding: '16px', fontSize: '14px', color: colors.textMuted }}>{entry.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'actions' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {data.actions.map((action, i) => (
              <div 
                key={i} 
                onClick={() => setSelectedProject(action.project)}
                style={{ background: colors.cardBg, border: `1px solid ${colors.border}`, borderLeft: `3px solid ${getStatusColor(action.status)}`, padding: '20px', cursor: 'pointer', opacity: action.status === 'Done' ? 0.6 : 1 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontWeight: 500, color: colors.white }}>{action.task}</span>
                  <span style={{ fontSize: '11px', textTransform: 'uppercase', fontFamily: 'JetBrains Mono, monospace', color: getStatusColor(action.status) }}>{action.status}</span>
                </div>
                <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: colors.textDim }}>
                  <span>{action.project}</span>
                  <span>{action.priority}</span>
                  {action.dueDate && <span>Due: {action.dueDate}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
