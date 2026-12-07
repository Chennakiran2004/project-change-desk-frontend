import { request } from './client'

export const login = (identifier, password) => {
  const key = identifier.includes('@') ? 'email' : 'username'
  return request('/api/auth/login', {
    method: 'POST',
    body: { [key]: identifier, password },
    auth: false,
  })
}

export const getMe = () => request('/api/auth/me')

export const logout = () => request('/api/auth/logout', { method: 'POST' })

export const getProjects = () => request('/api/projects')

export const createProject = (name) =>
  request('/api/projects', { method: 'POST', body: { name } })

export const getProject = (projectId) => request(`/api/projects/${projectId}`)

export const getVersions = (projectId) => request(`/api/projects/${projectId}/versions`)

export const getVersion = (projectId, versionNumber) =>
  request(`/api/projects/${projectId}/versions/${versionNumber}`)

export const uploadVersion = (projectId, file) => {
  const form = new FormData()
  form.append('file', file)
  return request(`/api/projects/${projectId}/versions`, { method: 'POST', body: form })
}

export const getComparisons = (projectId) => request(`/api/projects/${projectId}/comparisons`)

export const createComparison = (projectId, fromVersion, toVersion) =>
  request(`/api/projects/${projectId}/comparisons`, {
    method: 'POST',
    body: { from_version: fromVersion, to_version: toVersion },
  })

export const retryComparison = (comparisonId) =>
  request(`/api/comparisons/${comparisonId}/retry`, { method: 'POST' })

export const getPendingChanges = () => request('/api/changes?status=pending')

export const postDecision = (changeId, decision, comment) =>
  request(`/api/changes/${changeId}/decision`, { method: 'POST', body: { decision, comment } })

export const getChangeHistory = (changeId) => request(`/api/changes/${changeId}/history`)

export const getFeed = () => request('/api/feed')

export const getAlerts = () => request('/api/alerts')

export const markAlertRead = (alertId) =>
  request(`/api/alerts/${alertId}/read`, { method: 'POST' })
