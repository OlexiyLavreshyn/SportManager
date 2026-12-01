import api from './api'

export const matchService = {
  getById: (id) => api.get(`/matches/${id}`).then(r => r.data),
  getMyMatches: () => api.get('/users/me/matches').then(r => r.data),
  submitResult: (id, team1Score, team2Score) =>
    api.post(`/matches/${id}/result`, { team1_score: team1Score, team2_score: team2Score }).then(r => r.data),
  updateResult: (id, team1Score, team2Score) =>
    api.patch(`/matches/${id}/result`, { team1_score: team1Score, team2_score: team2Score }).then(r => r.data),
  checkIn: (id) => api.post(`/matches/${id}/check-in`).then(r => r.data),
  getCheckIns: (id) => api.get(`/matches/${id}/check-ins`).then(r => r.data),
}
