import { apiClient } from './api';

export const usersService = {
  async getProfile() {
    try {
      const res = await apiClient.get('/users/profile');
      // 호환: top-level 또는 {success,data}
      const body = res.data || {};
      const user = body.data || body;
      return { success: true, user };
    } catch (error) {
      const status = error?.response?.status;
      if (status === 401) return { success: false, code: 401 };
      return { success: false, code: status || 0, error: error?.response?.data || error?.message };
    }
  },
  async updateProfile(update) {
    try {
      const res = await apiClient.put('/users/profile', update);
      const body = res.data || {};
      const user = body.data || body;
      return { success: true, user };
    } catch (error) {
      const status = error?.response?.status;
      return { success: false, code: status || 0, error: error?.response?.data || error?.message };
    }
  },
  async uploadProfileImage(localUri) {
    try {
      const form = new FormData();
      const filename = localUri.split('/').pop() || `profile.jpg`;
      const ext = filename.split('.').pop()?.toLowerCase();
      const mime = ext === 'png' ? 'image/png' : (ext === 'gif' ? 'image/gif' : 'image/jpeg');
      form.append('file', { uri: localUri, name: filename, type: mime });

      const res = await apiClient.post('/users/profile/image', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const body = res.data || {};
      return { success: true, imageUrl: body.image_url, user: body.user };
    } catch (error) {
      console.error('프로필 이미지 업로드 실패:', error?.response?.data || error?.message);
      return { success: false };
    }
  },
};

export default usersService;


