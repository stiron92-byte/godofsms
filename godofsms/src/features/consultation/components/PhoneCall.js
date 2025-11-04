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
 * PhoneCall 컴포넌트
 * 
 * 전화상담을 위한 전화 화면입니다.
 * 녹음 동의 후 무당선생님에게 전화를 거는 화면을 제공합니다.
 */
const PhoneCall = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { consultation } = route.params || {};
  
  // 전화 상태 관리
  const [callStatus, setCallStatus] = useState('idle'); // idle, calling, connected, ended
  const [callDuration, setCallDuration] = useState(0);
  const [recordingConsent, setRecordingConsent] = useState(false);
  const [remainingTime, setRemainingTime] = useState(30 * 60); // 30분을 초로 변환
  const [isConsultationActive, setIsConsultationActive] = useState(true);
  
  // 애니메이션
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const callTimer = useRef(null);
  
  // 녹음 안내 확인
  useEffect(() => {
    if (!recordingConsent) {
      showRecordingNotice();
    }
  }, []);
  
  // 녹음 안내 알림
  const showRecordingNotice = () => {
    Alert.alert(
      '녹음 안내',
      '무당선생님과 고객의 통화내용은 녹음되며 상호인권과 추후 상담요약시스템에 활용을 위해 녹음됩니다.',
      [
        {
          text: '확인',
          onPress: () => {
            setRecordingConsent(true);
            // 바로 전화 걸기
            handleCall();
          },
        },
      ]
    );
  };
  
  // 전화 걸기
  const handleCall = () => {
    setCallStatus('calling');
    startPulseAnimation();
    
    // 3초 후 연결 시뮬레이션
    setTimeout(() => {
      setCallStatus('connected');
      startCallTimer();
    }, 3000);
  };
  
  // 전화 끊기
  const handleEndCall = () => {
    // 조기 종료 확인 (30분 중 5분 이상 남았을 때)
    if (remainingTime > 5 * 60) {
      Alert.alert(
        '상담 종료',
        '아직 상담 시간이 많이 남아있습니다. 정말로 상담을 종료하시겠습니까?',
        [
          {
            text: '계속 상담',
            style: 'cancel',
          },
          {
            text: '종료',
            style: 'destructive',
            onPress: () => {
              endCall();
            },
          },
        ]
      );
    } else {
      endCall();
    }
  };
  
  // 실제 통화 종료 처리
  const endCall = () => {
    setCallStatus('ended');
    setIsConsultationActive(false);
    stopCallTimer();
    stopPulseAnimation();
    
    // 2초 후 상담내역으로 이동
    setTimeout(() => {
      navigation.navigate('Main', { 
        screen: 'Consultation',
        params: { initialTab: 'completed' }
      });
    }, 2000);
  };
  
  // 펄스 애니메이션 시작
  const startPulseAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };
  
  // 펄스 애니메이션 중지
  const stopPulseAnimation = () => {
    pulseAnim.stopAnimation();
    pulseAnim.setValue(1);
  };
  
  // 통화 타이머 시작
  const startCallTimer = () => {
    callTimer.current = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);
  };
  
  // 통화 타이머 중지
  const stopCallTimer = () => {
    if (callTimer.current) {
      clearInterval(callTimer.current);
      callTimer.current = null;
    }
  };
  
  // 시간 포맷팅
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  // 남은 시간 포맷팅
  const formatRemainingTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  // 타이머 관리
  useEffect(() => {
    if (!isConsultationActive) return;
    
    const timer = setInterval(() => {
      setRemainingTime(prev => {
        if (prev <= 1) {
          setIsConsultationActive(false);
          Alert.alert('상담 종료', '상담 시간이 종료되었습니다.');
          
          // 상담내역 완료탭으로 이동
          navigation.navigate('Main', { 
            screen: 'Consultation',
            params: { initialTab: 'completed' }
          });
          
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [isConsultationActive]);

  // 컴포넌트 언마운트 시 타이머 정리
  useEffect(() => {
    return () => {
      stopCallTimer();
    };
  }, []);
  
  if (!consultation) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>상담 정보를 찾을 수 없습니다.</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Text style={styles.backButtonText}>돌아가기</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }
  
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>전화상담</Text>
        <View style={styles.placeholder} />
      </View>
      
      <View style={styles.content}>
        {/* 선생님 정보 */}
        <View style={styles.teacherInfo}>
          <Animated.View style={[styles.teacherImageContainer, { transform: [{ scale: pulseAnim }] }]}>
            <Image
              source={{ uri: consultation.teacherImage }}
              style={styles.teacherImage}
            />
          </Animated.View>
          <Text style={styles.teacherName}>{consultation.teacherName}</Text>
          <Text style={styles.consultationType}>{consultation.consultationType}</Text>
        </View>
        
        {/* 통화 상태 */}
        <View style={styles.callStatus}>
          {callStatus === 'calling' && (
            <Text style={styles.statusText}>선생님을 기다리는 중...</Text>
          )}
          {callStatus === 'connected' && (
            <Text style={styles.statusText}>통화 중</Text>
          )}
          {callStatus === 'ended' && (
            <Text style={styles.statusText}>통화 종료</Text>
          )}
        </View>
        
        {/* 통화 시간 및 남은 시간 */}
        {callStatus === 'connected' && (
          <View style={styles.timeContainer}>
            <Text style={styles.callDuration}>{formatTime(callDuration)}</Text>
            <Text style={styles.remainingTime}>남은 시간: {formatRemainingTime(remainingTime)}</Text>
          </View>
        )}
        
        {/* 녹음 상태 */}
        {recordingConsent && callStatus !== 'idle' && (
          <View style={styles.recordingStatus}>
            <View style={styles.recordingDot} />
            <Text style={styles.recordingText}>녹음 중</Text>
          </View>
        )}
        
        {/* 전화 버튼들 */}
        <View style={styles.callButtons}>
          {callStatus === 'calling' && (
            <TouchableOpacity
              style={[styles.callButton, styles.callButtonRed]}
              onPress={handleEndCall}
            >
              <Text style={styles.callButtonText}>📞</Text>
            </TouchableOpacity>
          )}
          
          {callStatus === 'connected' && (
            <TouchableOpacity
              style={[styles.callButton, styles.callButtonRed]}
              onPress={handleEndCall}
            >
              <Text style={styles.callButtonText}>📞</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  placeholder: {
    width: 34, // backButton과 균형 맞추기
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  teacherInfo: {
    alignItems: 'center',
    marginBottom: 60,
  },
  teacherImageContainer: {
    marginBottom: 20,
  },
  teacherImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: '#FFFFFF',
  },
  teacherName: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 8,
  },
  consultationType: {
    color: '#CCCCCC',
    fontSize: 16,
  },
  callStatus: {
    marginBottom: 20,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 18,
    textAlign: 'center',
  },
  timeContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  callDuration: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '300',
    fontFamily: 'monospace',
  },
  remainingTime: {
    color: '#CCCCCC',
    fontSize: 14,
    marginTop: 8,
  },
  recordingStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 40,
  },
  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF0000',
    marginRight: 8,
  },
  recordingText: {
    color: '#FF0000',
    fontSize: 14,
    fontWeight: '500',
  },
  callButtons: {
    marginBottom: 60,
  },
  callButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  callButtonGreen: {
    backgroundColor: '#4CAF50',
  },
  callButtonRed: {
    backgroundColor: '#F44336',
  },
  callButtonText: {
    fontSize: 32,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  errorText: {
    color: '#FFFFFF',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 20,
  },
});

export default PhoneCall;
