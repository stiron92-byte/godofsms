# 시작하기 (Getting Started)

## 🚀 빠른 시작

### 1. 앱 실행하기

```bash
# 프로젝트 폴더로 이동
cd skyline

# Expo 개발 서버 시작
npm start
```

그 다음:
- iOS: `i` 키를 눌러 iOS 시뮬레이터 실행
- Android: `a` 키를 눌러 Android 에뮬레이터 실행
- 실제 기기: Expo Go 앱으로 QR 코드 스캔

---

## 📱 새로운 기능 추가 튜토리얼

### 예제: "프로필" 기능 추가하기

#### Step 1: 폴더 구조 생성

```bash
# 기능 폴더와 하위 폴더 생성
mkdir -p src/features/profile/{screens,components,hooks,api}
```

#### Step 2: 화면 컴포넌트 생성

`src/features/profile/screens/ProfileScreen.js` 파일 생성:

```javascript
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING } from '@/shared/constants';
import { commonStyles } from '@/shared/styles';

const ProfileScreen = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <Text style={commonStyles.heading1}>프로필</Text>
      <Text style={commonStyles.bodyText}>
        프로필 화면입니다.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.xl,
  },
});

export default ProfileScreen;
```

#### Step 3: Index 파일 생성

`src/features/profile/index.js` 파일 생성:

```javascript
/**
 * Profile 기능 모듈
 */

export { default as ProfileScreen } from './screens/ProfileScreen';

// 추후 추가될 컴포넌트들
// export { default as ProfileHeader } from './components/ProfileHeader';
// export { default as useProfile } from './hooks/useProfile';
```

#### Step 4: 네비게이터에 추가

`src/navigation/AppNavigator.js` 수정:

```javascript
// Import 추가
import { ProfileScreen } from '../features/profile';

// Stack.Navigator 안에 Screen 추가
<Stack.Screen 
  name="Profile" 
  component={ProfileScreen}
  options={{
    animationEnabled: true,
  }}
/>
```

#### Step 5: 화면 이동 추가

메인 화면에서 프로필로 이동하는 버튼 추가:

```javascript
// src/features/main/screens/MainScreen.js
<TouchableOpacity 
  style={styles.button}
  onPress={() => navigation.navigate('Profile')}
>
  <Text style={styles.buttonText}>프로필</Text>
</TouchableOpacity>
```

---

## 🎨 공통 스타일 사용하기

### 색상 사용

```javascript
import { COLORS } from '@/shared/constants';

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.primary,      // #2D3561
  },
  text: {
    color: COLORS.textWhite,             // #FFFFFF
  },
});
```

### 간격 사용

```javascript
import { SPACING } from '@/shared/constants';

const styles = StyleSheet.create({
  container: {
    padding: SPACING.xl,                 // 20
    marginBottom: SPACING.md,            // 12
  },
});
```

### 공통 스타일 사용

```javascript
import { commonStyles } from '@/shared/styles';

// 컴포넌트에서 사용
<View style={[commonStyles.card, styles.customCard]}>
  <Text style={commonStyles.heading1}>제목</Text>
  <Text style={commonStyles.bodyText}>본문</Text>
</View>
```

---

## 🔧 공통 컴포넌트 만들기

### 예제: 재사용 가능한 버튼 컴포넌트

`src/shared/components/Button.js` 생성:

```javascript
import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZE } from '../constants';

/**
 * 재사용 가능한 버튼 컴포넌트
 * 
 * @param {string} title - 버튼 텍스트
 * @param {function} onPress - 클릭 이벤트 핸들러
 * @param {string} variant - 버튼 스타일 ('primary' | 'secondary' | 'outline')
 * @param {boolean} disabled - 비활성화 여부
 */
export const Button = ({ 
  title, 
  onPress, 
  variant = 'primary',
  disabled = false,
  style 
}) => {
  return (
    <TouchableOpacity 
      style={[
        styles.button,
        variant === 'secondary' && styles.buttonSecondary,
        variant === 'outline' && styles.buttonOutline,
        disabled && styles.buttonDisabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled}
    >
      <Text style={[
        styles.buttonText,
        variant === 'secondary' && styles.buttonTextSecondary,
        variant === 'outline' && styles.buttonTextOutline,
      ]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.xxl,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonSecondary: {
    backgroundColor: COLORS.secondary,
  },
  buttonOutline: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: COLORS.textWhite,
    fontSize: FONT_SIZE.lg,
    fontWeight: '600',
  },
  buttonTextSecondary: {
    color: COLORS.textWhite,
  },
  buttonTextOutline: {
    color: COLORS.primary,
  },
});
```

`src/shared/components/index.js` 생성:

```javascript
export { Button } from './Button';
// 추가 컴포넌트들도 여기에 export
```

사용 예:

```javascript
import { Button } from '@/shared/components';

<Button 
  title="로그인"
  onPress={handleLogin}
  variant="primary"
/>

<Button 
  title="취소"
  onPress={handleCancel}
  variant="outline"
/>
```

---

## 🪝 커스텀 훅 만들기

### 예제: API 호출 훅

`src/shared/hooks/useAsync.js` 생성:

```javascript
import { useState, useEffect } from 'react';

/**
 * 비동기 작업을 관리하는 훅
 * 
 * @param {function} asyncFunction - 비동기 함수
 * @param {boolean} immediate - 즉시 실행 여부
 */
export const useAsync = (asyncFunction, immediate = true) => {
  const [status, setStatus] = useState('idle');
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const execute = async () => {
    setStatus('loading');
    setData(null);
    setError(null);

    try {
      const response = await asyncFunction();
      setData(response);
      setStatus('success');
    } catch (error) {
      setError(error);
      setStatus('error');
    }
  };

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, []);

  return { execute, status, data, error };
};
```

사용 예:

```javascript
import { useAsync } from '@/shared/hooks/useAsync';

const MyComponent = () => {
  const { data, status, error, execute } = useAsync(
    () => fetch('https://api.example.com/data').then(res => res.json()),
    true  // 즉시 실행
  );

  if (status === 'loading') return <Loading />;
  if (status === 'error') return <Error message={error.message} />;
  if (status === 'success') return <Data data={data} />;

  return null;
};
```

---

## 🔌 API 서비스 설정

### API 클라이언트 설정

`src/services/api.js` 생성:

```javascript
import axios from 'axios';

// API 클라이언트 생성
export const apiClient = axios.create({
  baseURL: 'https://api.example.com',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor - 요청 전에 실행
apiClient.interceptors.request.use(
  (config) => {
    // 토큰이 있으면 헤더에 추가
    const token = null; // 여기서 토큰을 가져옴
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor - 응답 후에 실행
apiClient.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    // 에러 처리
    if (error.response?.status === 401) {
      // 인증 에러 처리
      console.log('Unauthorized');
    }
    return Promise.reject(error);
  }
);
```

### 기능별 API 파일

`src/features/main/api/mainApi.js` 생성:

```javascript
import { apiClient } from '@/services/api';

export const mainApi = {
  // 데이터 가져오기
  fetchData: async () => {
    return await apiClient.get('/data');
  },

  // 데이터 생성
  createData: async (data) => {
    return await apiClient.post('/data', data);
  },

  // 데이터 업데이트
  updateData: async (id, data) => {
    return await apiClient.put(`/data/${id}`, data);
  },

  // 데이터 삭제
  deleteData: async (id) => {
    return await apiClient.delete(`/data/${id}`);
  },
};
```

사용 예:

```javascript
import { mainApi } from '../api/mainApi';
import { useAsync } from '@/shared/hooks/useAsync';

const MyComponent = () => {
  const { data, status } = useAsync(() => mainApi.fetchData());

  // ...
};
```

---

## 📚 추가 리소스

- [React Native 공식 문서](https://reactnative.dev/)
- [React Navigation 문서](https://reactnavigation.org/)
- [Expo 문서](https://docs.expo.dev/)
- [프로젝트 구조 상세](./PROJECT_STRUCTURE.md)

---

이제 새로운 기능을 자유롭게 추가할 수 있습니다! 🚀

