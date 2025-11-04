import { apiClient } from './api';

export const reviewService = {
  async createReview({ consultationId, rating, comment }) {
    try {
      // 슬래시 유무에 영향받지 않도록 우선 '/reviews/' 사용
      const response = await apiClient.post('/reviews/', {
        consultation_id: consultationId,
        rating,
        comment,
      });
      return { success: true, data: response.data };
    } catch (error) {
      const status = error?.response?.status;
      const message = error?.response?.data || error?.message;
      return { success: false, error: { code: status || 0, message } };
    }
  },
};


