# Skyline - React Native 모바일 앱

한국 전통 스타일의 스플래시 화면을 가진 React Native CLI 모바일 애플리케이션입니다.

**🚀 React Native CLI + Metro Bundler 사용**

## 🎨 주요 기능

### 스플래시 화면
- 한국 전통 붉은 성문이 열리는 애니메이션
- 색동옷을 입은 아이 캐릭터
- 성문이 열리면서 앱 이름이 나타나는 효과
- 자동으로 메인 화면으로 전환

### 메인 화면
- 깔끔하고 모던한 UI 디자인
- 향후 기능 추가를 위한 확장 가능한 구조

## 🚀 시작하기

### 필요 조건
- Node.js (v20.9.0 이상)
- npm 또는 yarn
- **React Native CLI** (Expo 아님!)
- **iOS 개발** (Mac만):
  - Xcode 14 이상
  - CocoaPods
  - iOS Simulator
- **Android 개발**:
  - Android Studio
  - Android SDK
  - Android Emulator 또는 실제 기기

### 설치

1. 의존성 패키지 설치:
  ```bash
  cd skyline
  npm install
  ```

2. iOS 의존성 설치 (Mac만):
  ```bash
  cd ios
  bundle install
  bundle exec pod install
  cd ..
  ```

### 실행

#### Metro Bundler 시작
먼저 Metro bundler를 시작합니다:
```bash
npm start
```

#### iOS에서 실행 (Mac만 가능)
새 터미널 창에서:
```bash
npm run ios
```

또는 특정 시뮬레이터 지정:
```bash
npm run ios -- --simulator="iPhone 15 Pro"
```

#### Android에서 실행
안드로이드 에뮬레이터를 먼저 실행한 후, 새 터미널 창에서:
```bash
npm run android
```

### 문제 해결

#### Metro 캐시 삭제
```bash
npm start -- --reset-cache
```

#### iOS 빌드 문제
```bash
cd ios
pod install --repo-update
cd ..
npm run ios
```

#### Android 빌드 문제
```bash
cd android
./gradlew clean
cd ..
npm run android
```

## 📁 프로젝트 구조

```
skyline/
├── src/                          # 소스 코드 루트
│   ├── features/                 # 기능별 모듈
│   │   ├── splash/              # 스플래시 기능 (화면, 컴포넌트, 훅, API)
│   │   └── main/                # 메인 기능 (화면, 컴포넌트, 훅, API)
│   ├── shared/                   # 공통 리소스
│   │   ├── components/          # 공통 컴포넌트
│   │   ├── hooks/               # 공통 훅
│   │   ├── utils/               # 유틸리티 함수
│   │   ├── constants/           # 상수 (colors, dimensions)
│   │   └── styles/              # 공통 스타일
│   ├── services/                # 전역 서비스 (API 클라이언트 등)
│   └── navigation/              # 네비게이션 설정
├── assets/                      # 이미지, 폰트 등의 리소스
├── App.js                       # 앱의 루트 컴포넌트
├── package.json                 # 프로젝트 의존성 및 스크립트
├── README.md                    # 프로젝트 문서
└── PROJECT_STRUCTURE.md         # 상세 구조 문서
```~

📘 **상세한 구조 설명은 [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md)를 참고하세요.**

## 🛠️ 사용된 기술

- **React Native 0.82.0**: 크로스 플랫폼 모바일 앱 개발 프레임워크
- **React Native CLI**: 순수 네이티브 개발 환경
- **Metro Bundler**: JavaScript 번들러 (Expo 아님!)
- **React Navigation**: 화면 전환 및 네비게이션
- **React Native Animated API**: 부드러운 애니메이션 효과
- **CocoaPods**: iOS 의존성 관리

## 📱 화면 설명

### SplashScreen (스플래시 화면)
- **위치**: `src/features/splash/screens/SplashScreen.js`
- **기능**:
  - 한국 전통 붉은 성문 애니메이션
  - 색동옷 입은 아이 캐릭터
  - 성문이 좌우로 열리는 효과
  - 앱 이름 페이드인 효과
  - 3.5초 후 자동으로 메인 화면으로 전환

### MainScreen (메인 화면)
- **위치**: `src/features/main/screens/MainScreen.js`
- **기능**:
  - 깔끔한 카드 레이아웃
  - 향후 기능 추가를 위한 버튼들
  - 반응형 디자인

## 🏗️ 프로젝트 아키텍처

이 프로젝트는 **기능 기반(Feature-based) 아키텍처**를 사용합니다:

- ✅ **확장성**: 새로운 기능 추가가 쉬움
- ✅ **유지보수**: 기능별로 독립적이어서 관리가 편함
- ✅ **재사용성**: 공통 컴포넌트와 훅을 쉽게 재사용
- ✅ **팀 협업**: 기능별로 작업 분담이 명확함

각 기능(`features/`)은 자체 화면, 컴포넌트, 훅, API를 포함하며,
공통으로 사용되는 것들은 `shared/`에 위치합니다.

## 🎯 향후 개발 계획

- [ ] 앱 이름 확정 및 적용
- [ ] 실제 이미지 리소스 추가
- [ ] 메인 화면 기능 구현
- [ ] 추가 화면 개발
- [ ] 데이터 관리 (State Management)
- [ ] API 연동
- [ ] 사용자 인증 기능

## 📝 개발 참고사항

### 새로운 기능 추가하기
```bash
# 1. 기능 폴더 생성
mkdir -p src/features/[기능명]/{screens,components,hooks,api}

# 2. index.js 생성하여 export 관리
# 3. 네비게이터에 화면 추가
```

### 공통 컴포넌트 사용하기
```javascript
import { COLORS, SPACING, FONT_SIZE } from '@/shared/constants';
import { commonStyles } from '@/shared/styles';
```

### 애니메이션 수정
`src/features/splash/screens/SplashScreen.js`에서 다음 값들을 조정:
- `duration`: 애니메이션 지속 시간
- `delay`: 애니메이션 시작 전 대기 시간
- `setTimeout(3500)`: 메인 화면으로 전환되는 시간

### 색상 커스터마이징
`src/shared/constants/colors.js`에서 앱 전체의 색상을 한 곳에서 관리합니다.

## 📄 라이센스

이 프로젝트는 개인 프로젝트입니다.

## 👤 개발자

- 프로젝트 이름: Skyline
- 버전: 1.0.0

