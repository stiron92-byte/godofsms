import { apiClient } from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const teachersService = {
  async toggleFavorite(teacherId) {
    try {
      const res = await apiClient.post(`/teachers/${teacherId}/favorite`);
      const body = res.data || {};
      return { success: true, data: body.data || body };
    } catch (error) {
      const status = error?.response?.status;
      if (status === 401) return { success: false, code: 401, error: 'Unauthorized' };
      return { success: false, code: status || 0, error: error?.response?.data || error?.message };
    }
  },
  async getMyFavorites({ page = 1, limit = 50 } = {}) {
    try {
      const res = await apiClient.get('/teachers/favorites/my', { params: { page, limit } });
      const body = res.data || {};
      const data = body.data || body;
      return { success: true, teachers: data.teachers || [] };
    } catch (error) {
      const status = error?.response?.status;
      if (status === 401) return { success: false, code: 401, error: 'Unauthorized' };
      return { success: false, code: status || 0, error: error?.response?.data || error?.message };
    }
  },
  // Local fallback favorites (for immediate UX and when backend is stubbed)
  async getLocalFavorites() {
    try {
      const raw = await AsyncStorage.getItem('favorite_teachers');
      return JSON.parse(raw || '[]');
    } catch (e) {
      return [];
    }
  },
  async addLocalFavorite(teacher) {
    try {
      const list = await this.getLocalFavorites();
      const exists = list.find((t) => t.id === teacher.id);
      const next = exists ? list : [teacher, ...list];
      await AsyncStorage.setItem('favorite_teachers', JSON.stringify(next));
      return next;
    } catch (e) {
      return null;
    }
  },
  async removeLocalFavorite(teacherId) {
    try {
      const list = await this.getLocalFavorites();
      const next = list.filter((t) => t.id !== teacherId);
      await AsyncStorage.setItem('favorite_teachers', JSON.stringify(next));
      return next;
    } catch (e) {
      return null;
    }
  },
};

export default teachersService;


