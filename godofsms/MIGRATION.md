# Expo에서 React Native CLI로 마이그레이션

이 프로젝트는 Expo에서 React Native CLI로 성공적으로 마이그레이션되었습니다.

## 📋 변경 사항

### 1. 프로젝트 구조
```diff
- Expo 기반 프로젝트
+ React Native CLI 기반 프로젝트

+ ios/                    # iOS 네이티브 코드
+ android/                # Android 네이티브 코드
+ metro.config.js         # Metro bundler 설정
```

### 2. 패키지 변경
```diff
- expo
- expo-status-bar
+ react-native CLI 환경
+ react-native-gesture-handler
```

### 3. 실행 방법 변경
```diff
# Before (Expo)
- expo start
- expo start --ios
- expo start --android

# After (React Native CLI)
+ npm start              # Metro bundler
+ npm run ios            # iOS 실행
+ npm run android        # Android 실행
```

## 🎯 마이그레이션 이유

### Metro Bundler 직접 사용
- **더 빠른 빌드**: Expo 레이어 없이 직접 Metro 사용
- **더 많은 제어**: 네이티브 코드 직접 수정 가능
- **프로덕션 준비**: 완전한 네이티브 앱 빌드

### 장점
1. **성능 향상**: Expo 오버헤드 제거
2. **네이티브 모듈 사용**: 모든 네이티브 라이브러리 사용 가능
3. **커스터마이징**: iOS/Android 네이티브 코드 완전 제어
4. **앱 크기 감소**: 불필요한 Expo 모듈 제거

### 단점
1. **개발 설정 복잡**: Xcode, Android Studio 필요
2. **OTA 업데이트 없음**: CodePush 등 별도 솔루션 필요
3. **초기 설정 시간**: 네이티브 환경 구축 필요

## 🔄 코드 변경 사항

### index.js
```javascript
// gesture handler import 추가
import 'react-native-gesture-handler';
```

### App.js
```javascript
// 동일하게 유지
import { NavigationContainer } from '@react-navigation/native';
import { AppNavigator } from './src/navigation';
```

### metro.config.js (새로 추가)
```javascript
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const config = {
  // Metro 커스텀 설정
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
```

## 📱 플랫폼별 설정

### iOS (ios/)
- **Podfile**: CocoaPods 의존성 관리
- **xcworkspace**: Xcode 프로젝트
- **Info.plist**: 앱 권한 및 설정

### Android (android/)
- **build.gradle**: Gradle 빌드 설정
- **AndroidManifest.xml**: 앱 권한 및 설정
- **MainActivity**: 메인 액티비티

## 🚀 다음 단계

### 1. 네이티브 모듈 추가
이제 모든 React Native 라이브러리를 자유롭게 사용할 수 있습니다:
```bash
npm install react-native-camera
cd ios && pod install && cd ..
```

### 2. 네이티브 코드 커스터마이징
`ios/` 및 `android/` 폴더에서 네이티브 코드를 직접 수정할 수 있습니다.

### 3. 배포 준비
- **iOS**: Xcode에서 Archive 빌드
- **Android**: `./gradlew assembleRelease`

## 📚 참고 자료

- [React Native CLI 환경 설정](https://reactnative.dev/docs/environment-setup)
- [iOS 개발 가이드](https://reactnative.dev/docs/running-on-device)
- [Android 개발 가이드](https://reactnative.dev/docs/running-on-device#android)
- [Metro 설정](https://facebook.github.io/metro/docs/configuration)

## ⚠️ 주의 사항

### 개발 환경 필요
- **Mac**: iOS 개발을 위해 Xcode 필수
- **Windows/Linux**: Android만 개발 가능

### 빌드 시간
- 초기 빌드는 시간이 걸립니다 (5-10분)
- 이후 빌드는 빠릅니다 (Fast Refresh)

### 의존성 관리
- iOS: CocoaPods (`pod install`)
- Android: Gradle (자동)

---

**마이그레이션 완료!** 🎉

이제 Metro bundler를 사용하여 완전한 네이티브 환경에서 개발할 수 있습니다.

