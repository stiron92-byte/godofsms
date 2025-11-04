import { apiClient } from './api';

export const supportService = {
  async createInquiry({ title, content }) {
    try {
      const res = await apiClient.post('/support/inquiries', { title, content });
      return { success: true, id: (res.data && res.data.data && res.data.data.id) || null };
    } catch (error) {
      const status = error?.response?.status;
      if (status === 401) return { success: false, code: 401, error: 'Unauthorized' };
      return { success: false, code: status || 0, error: error?.response?.data || error?.message };
    }
  },
};

export default supportService;


