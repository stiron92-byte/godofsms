import React from 'react';
import {
  View,
  Image,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/**
 * DancheongHeader 컴포넌트
 * 
 * 심플한 공통 헤더 컴포넌트입니다.
 * 
 * 구성 요소:
 * - 왼쪽: 앱 로고 (assets/logo.png)
 * - 오른쪽: 벨 아이콘 (알림 버튼)
 * 
 * @param {Function} onNotificationPress - 알림 버튼 클릭 핸들러 (선택사항)
 */
const DancheongHeader = ({ onNotificationPress }) => {
  return (
    <SafeAreaView edges={['top']} style={styles.headerContainer}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      <View style={styles.headerContent}>
        {/* 왼쪽: 로고 */}
        <View style={styles.logoContainer}>
          <Image
            source={require('../../../assets/logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        {/* 중앙: 여백 */}
        <View style={styles.centerSpace} />

        {/* 오른쪽: 알림 버튼 */}
        <TouchableOpacity
          style={styles.notificationButton}
          onPress={onNotificationPress}
          activeOpacity={0.7}
        >
          <View style={styles.notificationIconContainer}>
            <View style={styles.bellBody} />
            <View style={styles.bellClapper} />
            <View style={styles.notificationDot} />
          </View>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E8EBED',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 60,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  logoContainer: {
    width: 120,
    height: 120,
    justifyContent: 'center',
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  centerSpace: {
    flex: 1,
  },
  notificationButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 22,
    backgroundColor: '#F5F7FA',
  },
  notificationIconContainer: {
    width: 24,
    height: 24,
    position: 'relative',
  },
  bellBody: {
    width: 18,
    height: 14,
    borderRadius: 9,
    borderWidth: 2.5,
    borderColor: '#2D3561',
    position: 'absolute',
    top: 2,
    left: 3,
  },
  bellClapper: {
    width: 4,
    height: 6,
    backgroundColor: '#2D3561',
    position: 'absolute',
    bottom: 0,
    left: 10,
    borderRadius: 2,
  },
  notificationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF6B6B',
    position: 'absolute',
    top: 0,
    right: 0,
  },
});

export default DancheongHeader;

