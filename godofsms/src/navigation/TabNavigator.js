import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, StyleSheet, Platform } from 'react-native';

// 각 탭 화면 import
import HomeScreen from '../features/home/screens/HomeScreen';
import ConsultationScreen from '../features/consultation/screens/ConsultationScreen';
import FortuneScreen from '../features/fortune/screens/FortuneScreen';
import MyPageScreen from '../features/mypage/screens/MyPageScreen';

const Tab = createBottomTabNavigator();

/**
 * TabNavigator 컴포넌트
 * 
 * 앱의 메인 탭 네비게이션을 구성합니다.
 * 4개의 주요 탭으로 구성:
 * - 홈 (Home)
 * - 상담내역 (Consultation History)
 * - 점사 (Fortune/Divination)
 * - 마이페이지 (My Page)
 * 
 * 각 탭은 이모지 아이콘과 레이블을 가집니다.
 */
const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false, // 각 화면의 헤더를 숨깁니다 (화면 자체에서 관리)
        tabBarActiveTintColor: '#2D3561', // 활성 탭 색상
        tabBarInactiveTintColor: '#95A5A6', // 비활성 탭 색상
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
      }}
    >
      {/* 홈 탭 */}
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: '홈',
          tabBarIcon: ({ focused }) => (
            <Text style={[
              styles.tabIcon,
              focused && styles.tabIconFocused
            ]}>
              🏠
            </Text>
          ),
        }}
      />

      {/* 상담내역 탭 */}
      <Tab.Screen
        name="Consultation"
        component={ConsultationScreen}
        options={{
          tabBarLabel: '상담내역',
          tabBarIcon: ({ focused }) => (
            <Text style={[
              styles.tabIcon,
              focused && styles.tabIconFocused
            ]}>
              📋
            </Text>
          ),
        }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            const isLoggedIn = Boolean(global?.userInfo?.isLoggedIn);
            if (!isLoggedIn) {
              e.preventDefault();
              navigation.navigate('Login');
            }
          },
        })}
      />

      {/* 점사 탭 */}
      <Tab.Screen
        name="Fortune"
        component={FortuneScreen}
        options={{
          tabBarLabel: '점사',
          tabBarIcon: ({ focused }) => (
            <Text style={[
              styles.tabIcon,
              focused && styles.tabIconFocused
            ]}>
              🔮
            </Text>
          ),
        }}
      />

      {/* 마이페이지 탭 */}
      <Tab.Screen
        name="MyPage"
        component={MyPageScreen}
        options={{
          tabBarLabel: '마이페이지',
          tabBarIcon: ({ focused }) => (
            <Text style={[
              styles.tabIcon,
              focused && styles.tabIconFocused
            ]}>
              👤
            </Text>
          ),
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E8EBED',
    height: Platform.OS === 'ios' ? 85 : 70, // iOS는 Safe Area를 고려하여 더 높게
    paddingBottom: Platform.OS === 'ios' ? 25 : 10, // iOS는 하단 여백을 더 크게
    paddingTop: 10,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  tabBarLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
    marginBottom: 2,
  },
  tabIcon: {
    fontSize: 24,
    opacity: 0.6,
    marginTop: 4,
  },
  tabIconFocused: {
    opacity: 1,
    transform: [{ scale: 1.1 }],
  },
});

export default TabNavigator;

