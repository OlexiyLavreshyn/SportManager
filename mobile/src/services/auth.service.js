import api from './api';
import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'Jktrxsw2005';

export const authService = {
    async login(email, password) {
      const response = await api.post('/auth/login', { email, password });

      const { token, user } = response.data.data;

      if (token) {
        await SecureStore.setItemAsync(TOKEN_KEY, token);
      }

      return { token, user };
    },

  async register(name, email, password) {
    const response = await api.post('/auth/register', { name, email, password });
    const { token, user } = response.data.data;
    if (token) {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    }
    return { token, user };
  },

  async logout() {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  },

  async getStoredToken() {
    try {
      return await SecureStore.getItemAsync(TOKEN_KEY);
    } catch {
      return null;
    }
  },

  async getMe() {
    const response = await api.get('/auth/me');
    return response.data.data;
  },
};
