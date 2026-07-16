const BASE_URL = '/v1'

export async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  })
  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: { message: 'Request failed' } }))
    throw new Error(error.error?.message ?? 'Request failed')
  }
  return res.json()
}

export const api = {
  // Projects
  getProjects: () => apiFetch<any[]>('/projects'),
  getProject: (id: string) => apiFetch<any>(`/projects/${id}`),
  createProject: (data: unknown) => apiFetch<any>('/projects', { method: 'POST', body: JSON.stringify(data) }),
  updateProject: (id: string, data: unknown) => apiFetch<any>(`/projects/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),

  // Tasks
  getTasks: (projectId: string) => apiFetch<any[]>(`/projects/${projectId}/tasks`),
  createTask: (projectId: string, data: unknown) => apiFetch<any>(`/projects/${projectId}/tasks`, { method: 'POST', body: JSON.stringify(data) }),
  updateTask: (projectId: string, taskId: string, data: unknown) => apiFetch<any>(`/projects/${projectId}/tasks/${taskId}`, { method: 'PATCH', body: JSON.stringify(data) }),

  // Sprints
  getSprints: (projectId: string) => apiFetch<any[]>(`/projects/${projectId}/sprints`),

  // Time entries
  getTimeEntries: () => apiFetch<any[]>('/time-entries'),
  createTimeEntry: (data: unknown) => apiFetch<any>('/time-entries', { method: 'POST', body: JSON.stringify(data) }),
  approveTimeEntry: (id: string) => apiFetch<any>(`/time-entries/${id}/approve`, { method: 'POST' }),
  rejectTimeEntry: (id: string, motivo: string) => apiFetch<any>(`/time-entries/${id}/reject`, { method: 'POST', body: JSON.stringify({ motivo }) }),

  // People
  getPeople: () => apiFetch<any[]>('/people'),
  createPerson: (data: unknown) => apiFetch<any>('/people', { method: 'POST', body: JSON.stringify(data) }),

  // Allocations
  getAllocations: (projectId?: string) => apiFetch<any[]>(`/allocations${projectId ? `?projectId=${projectId}` : ''}`),
  createAllocation: (data: unknown) => apiFetch<any>('/allocations', { method: 'POST', body: JSON.stringify(data) }),

  // Clients
  getClients: () => apiFetch<any[]>('/clients'),
  createClient: (data: unknown) => apiFetch<any>('/clients', { method: 'POST', body: JSON.stringify(data) }),

  // Copilot
  askCopilot: (pergunta: string) => apiFetch<any>('/copilot/ask', { method: 'POST', body: JSON.stringify({ pergunta }) }),

  // Dashboard
  getExecutiveDashboard: () => apiFetch<any>('/dashboard/executive'),
  getProjectDashboard: (projectId: string) => apiFetch<any>(`/dashboard/project/${projectId}`),
}