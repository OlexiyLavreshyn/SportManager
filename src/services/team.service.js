import api from './api'

export const teamService = {
  getAll: () => api.get('/teams').then(r => r.data),
  getById: (id) => api.get(`/teams/${id}`).then(r => r.data),
  getMyTeams: () => api.get('/users/me/teams').then(r => r.data),
  create: (name) => api.post('/teams', { name }).then(r => r.data),
  update: (id, name) => api.patch(`/teams/${id}`, { name }).then(r => r.data),
  delete: (id) => api.delete(`/teams/${id}`).then(r => r.data),
}
