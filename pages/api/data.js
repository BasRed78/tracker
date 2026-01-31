// In-memory data store (resets on redeploy, but persists during runtime)
// For production, you'd want a database - but this works for our use case

let data = {
  projects: [
    {
      name: "Seen",
      status: "Active",
      phase: "Development",
      priority: "High",
      nextMilestone: "Q1 2026 Soft Launch",
      milestoneDate: "2026-03-31",
      notes: "Mental health platform",
      lastUpdated: "2025-01-31"
    },
    {
      name: "GOOS",
      status: "Active",
      phase: "Pre-launch",
      priority: "High",
      nextMilestone: "Field Lab Launch",
      milestoneDate: "2026-02-01",
      notes: "Digital companion for young men with cancer",
      lastUpdated: "2025-01-31"
    },
    {
      name: "Billy",
      status: "Active",
      phase: "Prototype",
      priority: "Medium",
      nextMilestone: "Voice-first MVP",
      milestoneDate: "",
      notes: "Storytelling companion for Tony",
      lastUpdated: "2025-01-31"
    },
    {
      name: "AI Games Hackathon",
      status: "Active",
      phase: "Planning",
      priority: "High",
      nextMilestone: "Partnership finalized",
      milestoneDate: "",
      notes: "Techleap collaboration - Yasmine project",
      lastUpdated: "2025-01-31"
    },
    {
      name: "Red About Now",
      status: "Ongoing",
      phase: "Operations",
      priority: "Medium",
      nextMilestone: "",
      milestoneDate: "",
      notes: "Consultancy operations",
      lastUpdated: "2025-01-31"
    }
  ],
  timeLog: [],
  actions: []
}

export default function handler(req, res) {
  // CORS headers for API access
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  if (req.method === 'GET') {
    return res.status(200).json(data)
  }

  if (req.method === 'POST') {
    const { action, payload } = req.body

    switch (action) {
      case 'log_time':
        // payload: { project, hours, description, category?, date? }
        data.timeLog.push({
          date: payload.date || new Date().toISOString().split('T')[0],
          project: payload.project,
          hours: parseFloat(payload.hours),
          description: payload.description,
          category: payload.category || ''
        })
        return res.status(200).json({ success: true, message: 'Time logged' })

      case 'add_action':
        // payload: { task, project, priority, dueDate?, status? }
        data.actions.push({
          task: payload.task,
          project: payload.project,
          priority: payload.priority || 'Medium',
          dueDate: payload.dueDate || '',
          status: payload.status || 'Open',
          created: new Date().toISOString().split('T')[0]
        })
        return res.status(200).json({ success: true, message: 'Action added' })

      case 'update_action':
        // payload: { index, updates }
        if (data.actions[payload.index]) {
          data.actions[payload.index] = { ...data.actions[payload.index], ...payload.updates }
          return res.status(200).json({ success: true, message: 'Action updated' })
        }
        return res.status(404).json({ success: false, message: 'Action not found' })

      case 'add_project':
        // payload: { name, status, phase, priority, nextMilestone?, milestoneDate?, notes? }
        data.projects.push({
          name: payload.name,
          status: payload.status || 'Active',
          phase: payload.phase || '',
          priority: payload.priority || 'Medium',
          nextMilestone: payload.nextMilestone || '',
          milestoneDate: payload.milestoneDate || '',
          notes: payload.notes || '',
          lastUpdated: new Date().toISOString().split('T')[0]
        })
        return res.status(200).json({ success: true, message: 'Project added' })

      case 'update_project':
        // payload: { name, updates }
        const projectIndex = data.projects.findIndex(p => p.name.toLowerCase() === payload.name.toLowerCase())
        if (projectIndex !== -1) {
          data.projects[projectIndex] = { 
            ...data.projects[projectIndex], 
            ...payload.updates,
            lastUpdated: new Date().toISOString().split('T')[0]
          }
          return res.status(200).json({ success: true, message: 'Project updated' })
        }
        return res.status(404).json({ success: false, message: 'Project not found' })

      case 'archive_project':
        // payload: { name }
        const archiveIndex = data.projects.findIndex(p => p.name.toLowerCase() === payload.name.toLowerCase())
        if (archiveIndex !== -1) {
          data.projects[archiveIndex].status = 'Archived'
          data.projects[archiveIndex].lastUpdated = new Date().toISOString().split('T')[0]
          return res.status(200).json({ success: true, message: 'Project archived' })
        }
        return res.status(404).json({ success: false, message: 'Project not found' })

      case 'unarchive_project':
        // payload: { name, status? } - status defaults to 'Active'
        const unarchiveIndex = data.projects.findIndex(p => p.name.toLowerCase() === payload.name.toLowerCase())
        if (unarchiveIndex !== -1) {
          data.projects[unarchiveIndex].status = payload.status || 'Active'
          data.projects[unarchiveIndex].lastUpdated = new Date().toISOString().split('T')[0]
          return res.status(200).json({ success: true, message: 'Project unarchived' })
        }
        return res.status(404).json({ success: false, message: 'Project not found' })

      case 'delete_project':
        // payload: { name }
        const deleteIndex = data.projects.findIndex(p => p.name.toLowerCase() === payload.name.toLowerCase())
        if (deleteIndex !== -1) {
          const deleted = data.projects.splice(deleteIndex, 1)
          return res.status(200).json({ success: true, message: `Project "${deleted[0].name}" deleted` })
        }
        return res.status(404).json({ success: false, message: 'Project not found' })

      case 'complete_action':
        // payload: { index } or { task }
        let actionIndex = payload.index
        if (payload.task) {
          actionIndex = data.actions.findIndex(a => a.task.toLowerCase().includes(payload.task.toLowerCase()))
        }
        if (actionIndex !== -1 && data.actions[actionIndex]) {
          data.actions[actionIndex].status = 'Done'
          return res.status(200).json({ success: true, message: 'Action completed' })
        }
        return res.status(404).json({ success: false, message: 'Action not found' })

      default:
        return res.status(400).json({ success: false, message: 'Unknown action' })
    }
  }

  return res.status(405).json({ message: 'Method not allowed' })
}
