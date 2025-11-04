# Services 폴더

이 폴더에는 앱의 전역 서비스들이 포함됩니다.

## 예시

### api.js
API 클라이언트 설정
```javascript
import axios from 'axios';

export const apiClient = axios.create({
  baseURL: 'https://api.example.com',
  timeout: 10000,
});
```

### storage.js
로컬 스토리지 관리
```javascript
import AsyncStorage from '@react-native-async-storage/async-storage';

export const storage = {
  save: async (key, value) => { ... },
  get: async (key) => { ... },
  remove: async (key) => { ... },
};
```

### auth.js
인증 서비스
```javascript
export const authService = {
  login: async (credentials) => { ... },
  logout: async () => { ... },
  getUser: async () => { ... },
};
```

## 사용 예
```javascript
import { apiClient, storage, authService } from '@/services';
```

