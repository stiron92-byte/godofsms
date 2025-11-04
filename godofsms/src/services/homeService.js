// src/services/homeService.js
import { apiClient } from './api';

export const homeService = {
  // 인기 점술사 목록 조회
  async getPopularTeachers(limit = 10) {
    try {
      const response = await apiClient.get('/teachers/public', {
        params: {
          sort: 'rating',
          limit: limit
        }
      });
      
      return response.data.data.teachers || [];
    } catch (error) {
      console.error('인기 점술사 목록 조회 실패:', error);
      return [];
    }
  },

  // 최근 상담 내역 조회
  async getRecentConsultations(limit = 5) {
    try {
      const response = await apiClient.get('/consultations', {
        params: {
          limit: limit,
          status: 'completed'
        }
      });
      
      return response.data.data.consultations || [];
    } catch (error) {
      console.error('최근 상담 내역 조회 실패:', error);
      return [];
    }
  },

  // 최근 후기 조회 (공개)
  async getRecentReviews(limit = 10) {
    try {
      const response = await apiClient.get('/reviews/public', {
        params: {
          limit: limit
        }
      });
      
      return response.data.data.reviews || [];
    } catch (error) {
      console.error('최근 후기 조회 실패:', error);
      return [];
    }
  },

  // 상품 목록 조회 (공개)
  async getProducts(limit = 10) {
    try {
      const response = await apiClient.get('/products/public', {
        params: {
          limit: limit
        }
      });
      
      return response.data.data.products || [];
    } catch (error) {
      console.error('상품 목록 조회 실패:', error);
      return [];
    }
  },

  // 공개 통계 조회 (로그인 불필요)
  async getPublicStats() {
    try {
      const response = await apiClient.get('/consultations/stats/summary/public');
      return response.data.data;
    } catch (error) {
      console.error('공개 통계 조회 실패:', error);
      return {
        todayReservations: 0,
        monthlyConsultations: 0,
        upcomingReservations: 0,
        completedConsultations: 0,
        totalConsultations: 0
      };
    }
  },

  // 메뉴 목록 조회 (공개)
  async getMenus() {
    try {
      const response = await apiClient.get('/menus/public');
      return response.data.data.menus || [];
    } catch (error) {
      console.error('메뉴 목록 조회 실패:', error);
      return [];
    }
  },

  // 홈 화면 데이터 일괄 조회 (공개 데이터)
  async getHomeData() {
    try {
      const [teachers, reviews, products, stats, menus] = await Promise.all([
        this.getPopularTeachers(5),
        this.getRecentReviews(5),
        this.getProducts(5),
        this.getPublicStats(),
        this.getMenus()
      ]);

      return {
        teachers,
        reviews,
        products,
        stats,
        menus
      };
    } catch (error) {
      console.error('홈 화면 데이터 조회 실패:', error);
      return {
        teachers: [],
        reviews: [],
        products: [],
        stats: {
          todayReservations: 0,
          monthlyConsultations: 0,
          upcomingReservations: 0,
          completedConsultations: 0,
          totalConsultations: 0
        },
        menus: []
      };
    }
  },

  // 로그인된 사용자용 홈 데이터 조회
  async getAuthenticatedHomeData() {
    try {
      const [teachers, reviews, products, stats, menus] = await Promise.all([
        this.getPopularTeachers(5),
        this.getRecentReviews(5),
        this.getProducts(5),
        this.getUserStats(),
        this.getMenus()
      ]);

      return {
        teachers,
        reviews,
        products,
        stats,
        menus
      };
    } catch (error) {
      console.error('인증된 사용자 홈 화면 데이터 조회 실패:', error);
      return {
        teachers: [],
        reviews: [],
        products: [],
        stats: {
          todayReservations: 0,
          monthlyConsultations: 0,
          upcomingReservations: 0,
          completedConsultations: 0
        },
        menus: []
      };
    }
  }
};
