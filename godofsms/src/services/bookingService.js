import { apiClient } from './api';

export const bookingService = {
  async getAvailableSlots({ shamanId, date }) {
    try {
      const response = await apiClient.get('/schedules/available', {
        params: { shaman_id: shamanId, target_date: date },
      });
      const body = response.data || {};
      const available = body.available_slots || [];
      const booked = body.booked_intervals || [];
      return { availableSlots: available, bookedIntervals: booked };
    } catch (error) {
      console.error('예약 가능 시간 조회 실패:', error);
      return { availableSlots: [], bookedIntervals: [] };
    }
  },

  async getMyBookings() {
    try {
      const response = await apiClient.get('/schedules/bookings');
      const body = response.data || {};
      return body.bookings || [];
    } catch (error) {
      const status = error?.response?.status;
      if (status === 401) {
        return { error: { code: 401, message: 'Unauthorized' } };
      }
      console.error('예약 목록 조회 실패:', error?.response?.data || error?.message);
      return { error: { code: status || 0, message: error?.message } };
    }
  },

  async createBooking({
    shamanId,
    slotId,
    date,
    startTime,
    endTime,
    consultationType,
    question,
    totalPrice,
  }) {
    try {
      const payload = {
        shaman_id: shamanId,
        slot_id: slotId,
        date,
        start_time: startTime,
        end_time: endTime,
        consultation_type: consultationType, // 'chat' | 'call'
        question: question || null,
        total_price: typeof totalPrice === 'number' ? totalPrice : undefined,
      };
      const response = await apiClient.post('/schedules/bookings', payload);
      return { success: true, data: response.data };
    } catch (error) {
      const status = error?.response?.status;
      const data = error?.response?.data;
      console.error('예약 생성 실패:', data || error?.message);
      if (status === 401) {
        return { success: false, error: { code: 401, message: 'Unauthorized' } };
      }
      return { success: false, error: { code: status || 0, message: data || error?.message } };
    }
  },
};


