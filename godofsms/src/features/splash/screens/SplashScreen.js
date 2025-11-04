import React, { useEffect, useRef } from 'react';
import {
  View,
  Image,
  StyleSheet,
  Animated,
  StatusBar,
} from 'react-native';
import { ANIMATION_CONFIG } from '../../../config';

/**
 * SplashScreen 컴포넌트
 * 
 * splash.png 이미지를 사용한 심플한 스플래시 화면입니다.
 * 
 * 애니메이션 흐름:
 * 1. 이미지가 페이드인 (0.8초)
 * 2. 2초간 표시
 * 3. 자동으로 메인 화면으로 이동
 * 
 * @param {Object} navigation - React Navigation의 navigation 객체
 */
const SplashScreen = ({ navigation }) => {
  // 페이드인 애니메이션 값
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // 페이드인 애니메이션
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800, // 0.8초 동안 페이드인
      useNativeDriver: true,
    }).start();

    // 2초 후 메인 화면으로 자동 이동
    const timer = setTimeout(() => {
      navigation.replace('Main');
    }, 2000);

    // cleanup: 컴포넌트 언마운트 시 타이머 정리
    return () => clearTimeout(timer);
  }, [navigation, fadeAnim]);

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      
      {/* 스플래시 이미지 */}
      <Animated.View style={[styles.imageContainer, { opacity: fadeAnim }]}>
        <Image
          source={require('../../../../assets/splash.png')}
          style={styles.image}
          resizeMode="cover"
        />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF', // 흰색 배경
  },
  imageContainer: {
    flex: 1,
    width: '100%',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});

export default SplashScreen;

