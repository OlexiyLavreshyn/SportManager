import api from './api'

export const tournamentService = {
  getAll: () => api.get('/tournaments').then(r => r.data),
  getById: (id) => api.get(`/tournaments/${id}`).then(r => r.data),
  getMyTournaments: () => api.get('/users/me/tournaments').then(r => r.data),
  getOrganizedTournaments: () => api.get('/users/me/organized-tournaments').then(r => r.data),
  create: (data) => api.post('/tournaments', data).then(r => r.data),
  update: (id, data) => api.patch(`/tournaments/${id}`, data).then(r => r.data),
  delete: (id) => api.delete(`/tournaments/${id}`).then(r => r.data),
  register: (id, teamId) => api.post(`/tournaments/${id}/register`, { team_id: teamId }).then(r => r.data),
  closeRegistration: (id) => api.post(`/tournaments/${id}/close-registration`).then(r => r.data),
  generateBracket: (id) => api.post(`/tournaments/${id}/generate-bracket`).then(r => r.data),
  getBracket: (id) => api.get(`/tournaments/${id}/bracket`).then(r => r.data),
  getMatches: (id) => api.get(`/tournaments/${id}/matches`).then(r => r.data),
}
