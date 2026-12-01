import api from './api';

export const matchService = {
async getMyMatches() {
  const response = await api.get('/users/me/matches');
  return response.data;
},

  async getById(id) {
    const response = await api.get(`/matches/${id}`);
    return response.data;
  },

async checkIn(matchId, teamId) {
  const response = await api.post(
    `/matches/${matchId}/checkin`,
    {
      team_id: teamId,
    }
  );

  console.log(response.data);
  return response.data;
},

  async getRecentResults(params = {}) {
    const response = await api.get('/matches/results', { params });
    return response.data;
  },

  async reportResult(id, data) {
    const response = await api.post(`/matches/${id}/result`, data);
    return response.data;
  },
};
