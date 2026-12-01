import api from './api';

export const tournamentService = {
  async getAll(params = {}) {
    const response = await api.get('/tournaments', { params });
    return response.data.data;
  },

  async getById(id) {
    const response = await api.get(`/tournaments/${id}`);
    return response.data.data;
  },

  async getBracket(id) {
    const response = await api.get(`/tournaments/${id}/bracket`);
    console.log(response.data.data);
    return response.data.data;
  },

  async register(tournamentId, teamId) {
    const response = await api.post(
      `/tournaments/${tournamentId}/register`,
      { teamId }
    );
    return response.data.data;
  },

  async unregister(tournamentId, teamId) {
    const response = await api.delete(
      `/tournaments/${tournamentId}/register/${teamId}`
    );
    return response.data.data;
  },
};