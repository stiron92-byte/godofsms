import { apiClient } from './api';

export const paymentsService = {
  async list({ page = 1, limit = 50 } = {}) {
    try {
      const res = await apiClient.get('/payments', { params: { page, limit } });
      const body = res.data || {};
      const payload = body.data || body;
      return { success: true, payments: payload.payments || [] };
    } catch (error) {
      console.error('결제내역 조회 실패:', error?.response?.data || error?.message);
      return { success: false, payments: [] };
    }
  },
};

export default paymentsService;


