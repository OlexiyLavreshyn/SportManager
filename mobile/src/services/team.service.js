import api from './api';

export const teamService = {
  async getMyTeams() {
    try {
      const response = await api.get('/users/me/teams');

      //console.log(response.data);

      return response.data;
    } catch (error) {
      console.log('GET MY TEAMS ERROR');
      console.log('message:', error.message);
      console.log('status:', error.response?.status);
      console.log('response:', error.response?.data);
      console.log('config:', error.config);
      throw error;
    }
  },

  async getById(id) {
    const response = await api.get(`/teams/${id}`);
    return response.data;
  },

  async create(data) {
    const response = await api.post('/teams', data);
    return response.data;
  },

  async update(id, data) {
    const response = await api.put(`/teams/${id}`, data);
    return response.data;
  },

  async delete(id) {
    const response = await api.delete(`/teams/${id}`);
    return response.data;
  },

  async getMembers(id) {
    const response = await api.get(`/teams/${id}/members`);
    return response.data;
  },

  async addMember(teamId, userId) {
    const response = await api.post(`/teams/${teamId}/members`, { userId });
    return response.data;
  },

  async removeMember(teamId, userId) {
    const response = await api.delete(`/teams/${teamId}/members/${userId}`);
    return response.data;
  },
};
