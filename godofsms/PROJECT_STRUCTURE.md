# 프로젝트 구조 (Project Structure)

이 문서는 Skyline 앱의 폴더 구조와 각 폴더의 역할을 설명합니다.

## 📁 전체 구조 개요

```
skyline/
├── src/                          # 소스 코드 루트
│   ├── features/                 # 기능별 모듈
│   │   ├── splash/              # 스플래시 기능
│   │   │   ├── screens/         # 스플래시 화면
│   │   │   ├── components/      # 스플래시 전용 컴포넌트
│   │   │   ├── hooks/           # 스플래시 전용 훅
│   │   │   ├── api/             # 스플래시 관련 API
│   │   │   └── index.js         # 스플래시 모듈 export
│   │   └── main/                # 메인 기능
│   │       ├── screens/         # 메인 화면
│   │       ├── components/      # 메인 전용 컴포넌트
│   │       ├── hooks/           # 메인 전용 훅
│   │       ├── api/             # 메인 관련 API
│   │       └── index.js         # 메인 모듈 export
│   │
│   ├── shared/                   # 공통 리소스
│   │   ├── components/          # 공통 컴포넌트 (Button, Input 등)
│   │   ├── hooks/               # 공통 훅 (useDebounce, useAsync 등)
│   │   ├── utils/               # 유틸리티 함수
│   │   ├── constants/           # 상수 (colors, dimensions 등)
│   │   └── styles/              # 공통 스타일
│   │
│   ├── services/                # 전역 서비스
│   │   ├── api.js               # API 클라이언트 설정
│   │   ├── storage.js           # 로컬 스토리지 관리
│   │   └── auth.js              # 인증 서비스
│   │
│   └── navigation/              # 네비게이션 설정
│       ├── AppNavigator.js      # 메인 네비게이터
│       └── index.js             # 네비게이션 export
│
├── assets/                      # 정적 리소스
│   ├── images/                 # 이미지 파일
│   ├── fonts/                  # 폰트 파일
│   └── icons/                  # 아이콘 파일
│
├── App.js                       # 앱 진입점
├── package.json                # 프로젝트 의존성
└── README.md                   # 프로젝트 문서
```

---

## 📂 폴더별 상세 설명

### 1. `src/features/` - 기능별 모듈

각 기능을 독립적인 모듈로 관리합니다. 기능별로 폴더를 만들고, 그 안에 필요한 모든 것(화면, 컴포넌트, 훅, API)을 포함합니다.

**구조:**
```
features/
└── [기능명]/
    ├── screens/        # 해당 기능의 화면들
    ├── components/     # 해당 기능 전용 컴포넌트
    ├── hooks/          # 해당 기능 전용 훅
    ├── api/            # 해당 기능 관련 API 호출
    └── index.js        # 모듈 export
```

**장점:**
- 기능별로 독립적이어서 코드 관리가 쉬움
- 특정 기능을 찾거나 수정할 때 한 폴더만 보면 됨
- 팀 작업 시 충돌이 적음
- 새로운 기능 추가 시 폴더만 추가하면 됨

**사용 예:**
```javascript
// 다른 파일에서 사용
import { SplashScreen } from '@/features/splash';
import { MainScreen } from '@/features/main';
```

---

### 2. `src/shared/` - 공통 리소스

앱 전체에서 재사용되는 리소스들을 모아둡니다.

#### 2.1. `shared/components/` - 공통 컴포넌트
여러 화면에서 사용되는 재사용 가능한 UI 컴포넌트

**예시:**
```javascript
// Button.js
export const Button = ({ title, onPress, variant }) => { ... };

// Input.js
export const Input = ({ value, onChange, placeholder }) => { ... };

// Card.js
export const Card = ({ children, style }) => { ... };
```

**사용 예:**
```javascript
import { Button, Input, Card } from '@/shared/components';
```

#### 2.2. `shared/hooks/` - 공통 훅
여러 컴포넌트에서 사용되는 커스텀 훅

**예시:**
```javascript
// useDebounce.js
export const useDebounce = (value, delay) => { ... };

// useAsync.js
export const useAsync = (asyncFunction) => { ... };
```

**사용 예:**
```javascript
import { useDebounce, useAsync } from '@/shared/hooks';
```

#### 2.3. `shared/utils/` - 유틸리티 함수
날짜 포맷, 문자열 처리 등 순수 함수

**예시:**
```javascript
// formatters.js
export const formatDate = (date) => { ... };
export const formatCurrency = (amount) => { ... };

// validators.js
export const validateEmail = (email) => { ... };
```

**사용 예:**
```javascript
import { formatDate, validateEmail } from '@/shared/utils';
```

#### 2.4. `shared/constants/` - 상수
색상, 크기, 텍스트 등 앱 전체에서 사용되는 상수

**파일 구조:**
```
constants/
├── colors.js         # 색상 상수
├── dimensions.js     # 크기, 간격, 폰트 사이즈
└── index.js          # 통합 export
```

**사용 예:**
```javascript
import { COLORS, SPACING, FONT_SIZE } from '@/shared/constants';

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.primary,
    padding: SPACING.lg,
  },
  text: {
    fontSize: FONT_SIZE.xl,
    color: COLORS.textWhite,
  },
});
```

#### 2.5. `shared/styles/` - 공통 스타일
재사용 가능한 스타일 정의

**사용 예:**
```javascript
import { commonStyles } from '@/shared/styles';

<View style={[commonStyles.card, styles.customCard]} />
<Text style={commonStyles.heading1}>제목</Text>
```

---

### 3. `src/services/` - 전역 서비스

앱 전체에서 사용되는 서비스 계층

**예시:**
```javascript
// api.js - API 클라이언트
import axios from 'axios';
export const apiClient = axios.create({ ... });

// storage.js - 로컬 스토리지
export const storage = {
  save: async (key, value) => { ... },
  get: async (key) => { ... },
};

// auth.js - 인증
export const authService = {
  login: async (credentials) => { ... },
  logout: async () => { ... },
};
```

---

### 4. `src/navigation/` - 네비게이션

화면 간 이동을 관리하는 네비게이션 설정

**파일:**
- `AppNavigator.js`: 메인 네비게이터 정의
- `AuthNavigator.js`: 인증 관련 네비게이터 (추후 추가)
- `TabNavigator.js`: 탭 네비게이터 (추후 추가)

---

## 🎯 새로운 기능 추가하기

### 예시: "프로필" 기능 추가

1. **폴더 생성**
```bash
mkdir -p src/features/profile/{screens,components,hooks,api}
```

2. **화면 생성**
```javascript
// src/features/profile/screens/ProfileScreen.js
const ProfileScreen = () => { ... };
export default ProfileScreen;
```

3. **index.js 생성**
```javascript
// src/features/profile/index.js
export { default as ProfileScreen } from './screens/ProfileScreen';
```

4. **네비게이터에 추가**
```javascript
// src/navigation/AppNavigator.js
import { ProfileScreen } from '../features/profile';

<Stack.Screen name="Profile" component={ProfileScreen} />
```

---

## 📝 Import 경로 규칙

### 절대 경로 사용 (권장)
```javascript
// ✅ 좋은 예
import { COLORS } from '@/shared/constants';
import { Button } from '@/shared/components';
import { SplashScreen } from '@/features/splash';
```

### 상대 경로 사용
```javascript
// ⚠️ 같은 기능 내에서만 사용
import { useMainData } from '../hooks/useMainData';
import { MainCard } from '../components/MainCard';
```

---

## 💡 모범 사례

### 1. 기능 독립성
- 각 기능은 독립적으로 작동해야 함
- 다른 기능의 파일을 직접 import 하지 않기
- 공통으로 사용할 것은 `shared/`로 이동

### 2. 파일 명명 규칙
- 컴포넌트: PascalCase (예: `MainScreen.js`, `Button.js`)
- 훅: camelCase with 'use' prefix (예: `useDebounce.js`)
- 유틸: camelCase (예: `formatters.js`, `validators.js`)
- 상수: camelCase (예: `colors.js`, `dimensions.js`)

### 3. Export 규칙
- 각 폴더에 `index.js`를 만들어 export 관리
- Named export 사용 권장
- Default export는 컴포넌트에만 사용

### 4. 코드 구조
```javascript
// 1. Import
import React from 'react';
import { View, Text } from 'react-native';
import { COLORS } from '@/shared/constants';

// 2. 타입/상수 정의
const CONSTANTS = { ... };

// 3. 컴포넌트 정의
const MyComponent = () => { ... };

// 4. 스타일 정의
const styles = StyleSheet.create({ ... });

// 5. Export
export default MyComponent;
```

---

## 🔄 마이그레이션 가이드

기존 코드를 새로운 구조로 옮길 때:

1. **화면 파일**: `screens/` → `src/features/[기능명]/screens/`
2. **공통 컴포넌트**: 새로 만들거나 → `src/shared/components/`
3. **유틸 함수**: 새로 만들거나 → `src/shared/utils/`
4. **상수**: 새로 만들거나 → `src/shared/constants/`
5. **Import 경로 수정**: 상대 경로 → 절대 경로

---

## 📚 추가 리소스

- [React Native 공식 문서](https://reactnative.dev/)
- [React Navigation 문서](https://reactnavigation.org/)
- [Expo 문서](https://docs.expo.dev/)

---

이 구조는 프로젝트가 성장하면서 쉽게 확장할 수 있도록 설계되었습니다.
새로운 기능을 추가하거나 기존 기능을 수정할 때 이 문서를 참고하세요.

