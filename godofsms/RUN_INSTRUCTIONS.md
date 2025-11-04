# 🚀 빠른 실행 가이드

## Metro Bundler로 앱 실행하기

### Step 1: Metro Bundler 시작

터미널을 열고 다음 명령어를 실행하세요:

```bash
cd /Users/kimjaehyeon/Desktop/mudang/skyline
npm start
```

Metro bundler가 시작되고 다음과 같은 화면이 보일 것입니다:
```
               ######                ######               
             ###     ####        ####     ###             
            ##          ###    ###          ##            
            ##             ####             ##            
            ##             ####             ##            
            ##           ##    ##           ##            
            ##         ###      ###         ##            
             ##  ########################  ##             
          ######    ###            ###    ######          

               Welcome to Metro 0.83.3

To reload the app, press "r"
To open developer menu, press "d"
```

**Metro bundler는 이 터미널 창에서 계속 실행되어야 합니다!**

---

### Step 2: 앱 실행

#### 🍎 iOS (Mac만 가능)

**새로운 터미널 창**을 열고:

```bash
cd /Users/kimjaehyeon/Desktop/mudang/skyline
npm run ios
```

**또는 특정 시뮬레이터 선택:**
```bash
npm run ios -- --simulator="iPhone 15 Pro"
npm run ios -- --simulator="iPhone 14"
```

**iOS 시뮬레이터 목록 보기:**
```bash
xcrun simctl list devices
```

#### 🤖 Android

1. **안드로이드 에뮬레이터 실행**:
   - Android Studio 열기
   - AVD Manager에서 에뮬레이터 시작

2. **새로운 터미널 창**을 열고:
```bash
cd /Users/kimjaehyeon/Desktop/mudang/skyline
npm run android
```

---

## 🔧 유용한 명령어

### Metro 캐시 삭제
문제가 있을 때 캐시를 삭제하세요:
```bash
npm start -- --reset-cache
```

### iOS 새로 빌드
```bash
cd ios
pod install --repo-update
cd ..
npm run ios
```

### Android 새로 빌드
```bash
cd android
./gradlew clean
cd ..
npm run android
```

### 개발자 메뉴 열기
- **iOS**: Cmd + D
- **Android**: Cmd + M (Mac) 또는 Ctrl + M (Windows/Linux)

### Fast Refresh (자동 새로고침)
코드를 저장하면 자동으로 앱이 새로고침됩니다!

---

## 📱 실제 기기에서 실행

### iOS 실제 기기
1. Xcode에서 `ios/skyline.xcworkspace` 열기
2. 상단에서 기기 선택
3. Bundle Identifier 변경 (유니크해야 함)
4. Signing & Capabilities에서 Team 설정
5. Run 버튼 클릭

### Android 실제 기기
1. USB 디버깅 활성화
2. 기기를 USB로 연결
3. `adb devices`로 연결 확인
4. `npm run android` 실행

---

## ⚠️ 자주 발생하는 문제

### "Metro bundler가 시작되지 않아요"
```bash
# 포트가 사용중일 수 있습니다
lsof -ti:8081 | xargs kill -9
npm start
```

### "iOS 빌드가 실패해요"
```bash
# CocoaPods 재설치
cd ios
rm -rf Pods Podfile.lock
pod install
cd ..
npm run ios
```

### "Android 빌드가 실패해요"
```bash
# Gradle 캐시 삭제
cd android
./gradlew clean
cd ..
npm run android
```

### "변경사항이 반영되지 않아요"
1. Metro에서 `r` 키 눌러 리로드
2. 또는 개발자 메뉴에서 "Reload" 선택
3. 그래도 안되면 캐시 삭제: `npm start -- --reset-cache`

---

## 💡 개발 팁

### 1. 두 개의 터미널 창 사용
- **터미널 1**: Metro bundler 실행 (`npm start`)
- **터미널 2**: iOS/Android 앱 실행

### 2. Hot Reload 활성화
개발자 메뉴에서:
- ✅ Fast Refresh
- ✅ Hot Reloading

### 3. 로그 확인
```bash
# iOS 로그
npx react-native log-ios

# Android 로그
npx react-native log-android
```

### 4. 디버깅
개발자 메뉴에서:
- "Debug" 선택
- Chrome DevTools에서 디버깅

---

## 📚 다음 단계

1. **코드 수정**: `src/` 폴더의 파일들을 수정하세요
2. **새 기능 추가**: [GETTING_STARTED.md](./GETTING_STARTED.md) 참고
3. **구조 이해**: [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) 읽기

---

**Happy Coding! 🎉**

