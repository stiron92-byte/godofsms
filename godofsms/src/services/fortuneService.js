import { apiClient } from './api';

export const fortuneService = {
  // 점술사 목록 조회
  async getTeachers(params = {}) {
    try {
      const response = await apiClient.get('/teachers/public', { params });
      return response.data.data.teachers || [];
    } catch (error) {
      console.error('점술사 목록 조회 실패:', error);
      return [];
    }
  },

  // 상품 목록 조회
  async getProducts(params = {}) {
    try {
      const response = await apiClient.get('/products/public', { params });
      return response.data.data.products || [];
    } catch (error) {
      console.error('상품 목록 조회 실패:', error);
      return [];
    }
  },

  // 점술사 검색
  async searchTeachers(query) {
    try {
      const response = await apiClient.get('/teachers/public', { 
        params: { search: query } 
      });
      return response.data.data.teachers || [];
    } catch (error) {
      console.error('점술사 검색 실패:', error);
      return [];
    }
  }
};
