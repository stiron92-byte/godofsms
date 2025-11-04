import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppNavigator } from './src/navigation';

/**
 * App 컴포넌트 - 앱의 루트 컴포넌트
 * 
 * SafeAreaProvider와 NavigationContainer로 전체 앱을 감싸고,
 * AppNavigator를 통해 화면 네비게이션을 관리합니다.
 * 
 * SafeAreaProvider: 노치, 상태바 등 Safe Area를 처리
 * NavigationContainer: React Navigation의 컨텍스트 제공
 * 
 * 프로젝트 구조:
 * - src/features/        : 기능별 폴더 (splash, main 등)
 * - src/shared/          : 공통 리소스 (components, hooks, utils, constants, styles)
 * - src/services/        : 전역 서비스 (API 클라이언트 등)
 * - src/navigation/      : 네비게이션 설정
 */
export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

