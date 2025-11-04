import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';

/**
 * ShamanPhoneCall 컴포넌트
 * 
 * 무당선생님이 전화상담을 받는 화면입니다.
 * 고객이 걸어온 전화를 받을 수 있는 UI를 제공합니다.
 */
const ShamanPhoneCall = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { consultation } = route.params || {};
  
  // 전화 상태 관리
  const [callStatus, setCallStatus] = useState('incoming'); // incoming, ringing, connected, ended
  const [callDuration, setCallDuration] = useState(0);
  const [remainingTime, setRemainingTime] = useState(30 * 60); // 30분을 초로 변환
  const [isConsultationActive, setIsConsultationActive] = useState(false);
  
  // 애니메이션
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const callTimer = useRef(null);
  
  // 전화 받기
  const handleAnswerCall = () => {
    setCallStatus('connected');
    setIsConsultationActive(true);
    startCallTimer();
    startPulseAnimation();
  };
  
  // 전화 거절
  const handleRejectCall = () => {
    setCallStatus('ended');
    Alert.alert(
      '전화 거절',
      '고객의 전화를 거절했습니다.',
      [
        {
          text: '확인',
          onPress: () => navigation.goBack(),
        },
      ]
    );
  };
  
  // 전화 끊기
  const handleEndCall = () => {
    setCallStatus('ended');
    setIsConsultationActive(false);
    stopCallTimer();
    
    Alert.alert(
      '통화 종료',
      '상담이 종료되었습니다.',
      [
        {
          text: '확인',
          onPress: () => navigation.goBack(),
        },
      ]
    );
  };
  
  // 통화 타이머 시작
  const startCallTimer = () => {
    callTimer.current = setInterval(() => {
      setCallDuration(prev => prev + 1);
      setRemainingTime(prev => {
        if (prev <= 1) {
          handleEndCall();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };
  
  // 통화 타이머 중지
  const stopCallTimer = () => {
    if (callTimer.current) {
      clearInterval(callTimer.current);
      callTimer.current = null;
    }
  };
  
  // 펄스 애니메이션 시작
  const startPulseAnimation = () => {
    const pulse = () => {
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]).start(pulse);
    };
    pulse();
  };
  
  // 시간 포맷팅
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };
  
  // 남은 시간 포맷팅
  const formatRemainingTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };
  
  // 컴포넌트 언마운트 시 타이머 정리
  useEffect(() => {
    return () => {
      stopCallTimer();
    };
  }, []);
  
  // 수신 중 화면
  if (callStatus === 'incoming') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>전화 수신</Text>
        </View>
        
        <View style={styles.content}>
          {/* 고객 정보 */}
          <View style={styles.customerInfo}>
            <Animated.View style={[styles.customerImageContainer, { transform: [{ scale: pulseAnim }] }]}>
              <Image
                source={consultation?.customerImage ? { uri: consultation.customerImage } : require('../../../../assets/basic.png')}
                style={styles.customerImage}
              />
            </Animated.View>
            <Text style={styles.customerName}>{consultation?.customerName || '고객'}</Text>
            <Text style={styles.consultationType}>{consultation?.consultationType || '전화상담'}</Text>
            <Text style={styles.incomingText}>전화가 걸려왔습니다</Text>
          </View>
          
          {/* 전화 버튼들 */}
          <View style={styles.callButtons}>
            <TouchableOpacity 
              style={styles.rejectButton} 
              onPress={handleRejectCall}
            >
              <Text style={styles.rejectButtonText}>거절</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.answerButton} 
              onPress={handleAnswerCall}
            >
              <Text style={styles.answerButtonText}>받기</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }
  
  // 통화 중 화면
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>전화상담</Text>
      </View>
      
      <View style={styles.content}>
        {/* 고객 정보 */}
        <View style={styles.customerInfo}>
          <Animated.View style={[styles.customerImageContainer, { transform: [{ scale: pulseAnim }] }]}>
            <Image
              source={consultation?.customerImage ? { uri: consultation.customerImage } : require('../../../../assets/basic.png')}
              style={styles.customerImage}
            />
          </Animated.View>
          <Text style={styles.customerName}>{consultation?.customerName || '고객'}</Text>
          <Text style={styles.consultationType}>{consultation?.consultationType || '전화상담'}</Text>
        </View>
        
        {/* 통화 상태 */}
        <View style={styles.callStatus}>
          <Text style={styles.statusText}>통화 중</Text>
        </View>
        
        {/* 통화 시간 및 남은 시간 */}
        <View style={styles.timeContainer}>
          <Text style={styles.callDuration}>{formatTime(callDuration)}</Text>
          <Text style={styles.remainingTime}>남은 시간: {formatRemainingTime(remainingTime)}</Text>
        </View>
        
        {/* 녹음 상태 */}
        <View style={styles.recordingStatus}>
          <View style={styles.recordingIndicator} />
          <Text style={styles.recordingText}>녹음 중</Text>
        </View>
        
        {/* 전화 끊기 버튼 */}
        <TouchableOpacity 
          style={styles.endCallButton} 
          onPress={handleEndCall}
        >
          <Text style={styles.endCallButtonText}>전화 끊기</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2D3561',
  },
  header: {
    paddingVertical: 20,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  customerInfo: {
    alignItems: 'center',
    marginBottom: 40,
  },
  customerImageContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  customerImage: {
    width: '100%',
    height: '100%',
    borderRadius: 60,
  },
  customerName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  consultationType: {
    fontSize: 16,
    color: '#B0B0B0',
    marginBottom: 8,
  },
  incomingText: {
    fontSize: 18,
    color: '#FFD93D',
    fontWeight: '600',
  },
  callButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    paddingHorizontal: 40,
  },
  rejectButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FF6B6B',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  rejectButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  answerButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  answerButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  callStatus: {
    alignItems: 'center',
    marginBottom: 20,
  },
  statusText: {
    fontSize: 18,
    color: '#4CAF50',
    fontWeight: '600',
  },
  timeContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  callDuration: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  remainingTime: {
    fontSize: 16,
    color: '#B0B0B0',
  },
  recordingStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 40,
  },
  recordingIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FF6B6B',
    marginRight: 8,
  },
  recordingText: {
    fontSize: 14,
    color: '#B0B0B0',
  },
  endCallButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FF6B6B',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  endCallButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ShamanPhoneCall;
