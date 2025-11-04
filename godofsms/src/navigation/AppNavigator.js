import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { SplashScreen } from '../features/splash';
import { LoginScreen } from '../features/auth';
import TabNavigator from './TabNavigator';
import ProfileEditScreen from '../features/mypage/screens/ProfileEditScreen';
import { PaymentHistoryScreen, SettlementHistoryScreen, MyReviewsScreen } from '../features/mypage';
import SupportScreen from '../features/mypage/screens/SupportScreen';
import FAQScreen from '../features/mypage/screens/FAQScreen';
import MyTeachersScreen from '../features/mypage/screens/MyTeachersScreen';
import InquiryScreen from '../features/mypage/screens/InquiryScreen';
import { ChatRoom, PhoneCall } from '../features/consultation/components';
import ShamanPhoneCall from '../features/consultation/components/ShamanPhoneCall';

/**
 * Stack Navigator 생성
 * 
 * React Navigation의 Stack Navigator를 사용하여 
 * 화면 간 전환을 관리합니다.
 */
const Stack = createStackNavigator();

/**
 * AppNavigator 컴포넌트
 * 
 * 앱의 전체 네비게이션 구조를 정의합니다.
 * 
 * 화면 구성:
 * 1. Splash: 앱 시작 시 보여지는 스플래시 화면 (초기 화면)
 * 2. Main: 탭 네비게이터 (홈, 상담내역, 점사, 마이페이지)
 * 
 * 네비게이션 옵션:
 * - headerShown: false - 모든 화면에서 기본 헤더 숨김
 * - gestureEnabled: false - 제스처로 뒤로가기 비활성화
 */
const AppNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{
        headerShown: false, // 모든 화면에서 헤더 숨김
        gestureEnabled: false, // 제스처로 뒤로가기 비활성화
      }}
    >
      {/* 스플래시 화면 - 앱 시작 시 첫 화면 */}
      <Stack.Screen 
        name="Splash" 
        component={SplashScreen}
        options={{
          animationEnabled: false, // 스플래시 화면은 애니메이션 없이 표시
        }}
      />
      
      {/* 로그인 화면 */}
      <Stack.Screen 
        name="Login" 
        component={LoginScreen}
        options={{
          animationEnabled: true,
        }}
      />
      
      {/* 메인 탭 네비게이터 */}
      <Stack.Screen 
        name="Main" 
        component={TabNavigator}
        options={{
          animationEnabled: true, // 메인 화면으로 전환 시 애니메이션 사용
        }}
      />
      
      {/* 프로필 수정 화면 */}
      <Stack.Screen 
        name="ProfileEdit" 
        component={ProfileEditScreen}
        options={{
          animationEnabled: true,
        }}
      />
      
      {/* 결제내역 화면 */}
      <Stack.Screen 
        name="PaymentHistory" 
        component={PaymentHistoryScreen}
        options={{
          animationEnabled: true,
        }}
      />
      
      {/* 정산내역 화면 */}
      <Stack.Screen 
        name="SettlementHistory" 
        component={SettlementHistoryScreen}
        options={{
          animationEnabled: true,
        }}
      />
      
      {/* 나의 리뷰 화면 */}
      <Stack.Screen 
        name="MyReviews" 
        component={MyReviewsScreen}
        options={{
          animationEnabled: true,
        }}
      />
      {/* 나의 선생님 */}
      <Stack.Screen 
        name="MyTeachers" 
        component={MyTeachersScreen}
        options={{
          animationEnabled: true,
        }}
      />
      {/* 고객센터 */}
      <Stack.Screen 
        name="Support" 
        component={SupportScreen}
        options={{
          animationEnabled: true,
        }}
      />
      {/* FAQ */}
      <Stack.Screen 
        name="FAQ" 
        component={FAQScreen}
        options={{
          animationEnabled: true,
        }}
      />
      {/* 1:1 문의 */}
      <Stack.Screen 
        name="Inquiry" 
        component={InquiryScreen}
        options={{
          animationEnabled: true,
        }}
      />
      
        {/* 채팅방 화면 */}
        <Stack.Screen 
          name="ChatRoom" 
          component={ChatRoom}
          options={{
            animationEnabled: true,
          }}
        />
        {/* 전화상담 화면 */}
        <Stack.Screen 
          name="PhoneCall" 
          component={PhoneCall}
          options={{
            animationEnabled: true,
            headerShown: false,
          }}
        />
        {/* 무당선생님 전화상담 화면 */}
        <Stack.Screen 
          name="ShamanPhoneCall" 
          component={ShamanPhoneCall}
          options={{
            animationEnabled: true,
            headerShown: false,
          }}
        />
      </Stack.Navigator>
  );
};

export default AppNavigator;

