import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { APP_CONFIG } from '../../../config';

/**
 * MainScreen 컴포넌트
 * 
 * 앱의 메인 화면입니다.
 * 현재는 기본 레이아웃만 구현되어 있으며, 
 * 향후 필요한 기능들을 추가할 수 있는 구조로 되어 있습니다.
 * 
 * @param {Object} navigation - React Navigation의 navigation 객체
 */
const MainScreen = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      <View style={styles.content}>
        {/* 헤더 영역 */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>메인 화면</Text>
          <Text style={styles.headerSubtitle}>
            여기에 앱의 주요 기능이 들어갑니다
          </Text>
        </View>

        {/* 컨텐츠 영역 */}
        <View style={styles.mainContent}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>환영합니다! 🎉</Text>
            <Text style={styles.cardDescription}>
              이 영역에 원하시는 기능을 추가할 수 있습니다.
            </Text>
          </View>

          {/* 예시 버튼들 - 향후 기능 추가 시 사용 */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={styles.button}
              onPress={() => {
                // 향후 기능 추가 시 사용
                console.log('버튼 1 클릭');
              }}
            >
              <Text style={styles.buttonText}>기능 1</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.button}
              onPress={() => {
                // 향후 기능 추가 시 사용
                console.log('버튼 2 클릭');
              }}
            >
              <Text style={styles.buttonText}>기능 2</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.button}
              onPress={() => {
                // 향후 기능 추가 시 사용
                console.log('버튼 3 클릭');
              }}
            >
              <Text style={styles.buttonText}>기능 3</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 푸터 영역 */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>{APP_CONFIG.name} v{APP_CONFIG.version}</Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA', // 밝은 회색 배경
  },
  content: {
    flex: 1,
    padding: 20,
  },
  header: {
    paddingVertical: 20,
    paddingHorizontal: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 20,
    // 그림자 효과
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2D3561',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#7F8C8D',
  },
  mainContent: {
    flex: 1,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    // 그림자 효과
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2D3561',
    marginBottom: 12,
  },
  cardDescription: {
    fontSize: 16,
    color: '#7F8C8D',
    lineHeight: 24,
  },
  buttonContainer: {
    gap: 15,
  },
  button: {
    backgroundColor: '#2D3561',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    // 그림자 효과
    shadowColor: '#2D3561',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#95A5A6',
  },
});

export default MainScreen;

