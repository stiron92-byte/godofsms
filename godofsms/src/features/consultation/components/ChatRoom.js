import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { launchImageLibrary } from 'react-native-image-picker';

/**
 * ChatRoom 컴포넌트
 * 
 * 채팅상담을 위한 채팅방 화면입니다.
 * 타이머, 메시지 전송, 이미지 전송 기능을 제공합니다.
 */
const ChatRoom = ({ route }) => {
  const navigation = useNavigation();
  const { consultation } = route.params;
  
  // 상태 관리
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [remainingTime, setRemainingTime] = useState(30 * 60); // 30분을 초로 변환
  const [isConsultationActive, setIsConsultationActive] = useState(true);
  
  const scrollViewRef = useRef(null);
  
  // 타이머 효과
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
  
  // 시간 포맷팅
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };
  
  // 이미지 첨부
  const handleAttachImage = () => {
    const options = {
      mediaType: 'photo',
      quality: 0.8,
      maxWidth: 800,
      maxHeight: 800,
    };

    launchImageLibrary(options, (response) => {
      if (response.didCancel || response.error) {
        return;
      }

      if (response.assets && response.assets[0]) {
        const imageUri = response.assets[0].uri;
        
        const imageMessage = {
          id: Date.now(),
          text: '',
          image: imageUri,
          isUser: true,
          timestamp: new Date(),
        };
        
        setMessages(prev => [...prev, imageMessage]);
        
        // 자동 스크롤
        setTimeout(() => {
          scrollViewRef.current?.scrollToEnd({ animated: true });
        }, 100);
        
        // 선생님 이미지 응답 시뮬레이션 (3초 후)
        setTimeout(() => {
          const teacherImageMessage = {
            id: Date.now() + 1,
            text: '이 사진을 보니 더 명확해지네요. 이런 상황에서는...',
            image: 'https://i.pravatar.cc/300?img=1', // 선생님 프로필 이미지
            isUser: false,
            timestamp: new Date(),
          };
          
          setMessages(prev => [...prev, teacherImageMessage]);
          
          setTimeout(() => {
            scrollViewRef.current?.scrollToEnd({ animated: true });
          }, 100);
        }, 3000);
      }
    });
  };

  // 메시지 전송
  const handleSendMessage = () => {
    if (inputText.trim() === '') return;
    
    const newMessage = {
      id: Date.now(),
      text: inputText.trim(),
      isUser: true,
      timestamp: new Date(),
    };
    
    setMessages(prev => [...prev, newMessage]);
    setInputText('');
    
    // 자동 스크롤
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
    
    // 선생님 응답 시뮬레이션 (3초 후)
    setTimeout(() => {
      const responses = [
        '네, 이해했습니다. 더 자세히 말씀해 주세요.',
        '그렇군요. 그런 상황에서는 어떻게 하시는 것이 좋을까요?',
        '좋은 질문이네요. 사주상으로는...',
        '그 부분에 대해 더 구체적으로 설명해 드릴게요.',
        '혹시 다른 궁금한 점이 있으시나요?',
      ];
      
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      const teacherMessage = {
        id: Date.now() + 1,
        text: randomResponse,
        isUser: false,
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, teacherMessage]);
      
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }, 3000);
  };
  
  // 상담 종료
  const handleEndConsultation = () => {
    Alert.alert(
      '상담 종료',
      '정말로 상담을 종료하시겠습니까?',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '종료',
          style: 'destructive',
          onPress: () => {
            setIsConsultationActive(false);
            Alert.alert('상담 종료', '상담이 종료되었습니다.');
            
            // 상담내역 완료탭으로 이동
            navigation.navigate('Main', { 
              screen: 'Consultation',
              params: { initialTab: 'completed' }
            });
          },
        },
      ]
    );
  };
  
  // 메시지 렌더링
  const renderMessage = (message, index) => {
    const prevMessage = index > 0 ? messages[index - 1] : null;
    const showProfile = !prevMessage || prevMessage.isUser !== message.isUser;
    
    return (
      <View
        key={message.id}
        style={[
          styles.messageWrapper,
          message.isUser ? styles.userMessageWrapper : styles.teacherMessageWrapper,
        ]}
      >
        {/* 프로필 사진 (선생님 메시지에만 표시, 연속된 메시지가 아닐 때만) */}
        {!message.isUser && showProfile && (
          <Image
            source={{ uri: consultation.teacherImage }}
            style={styles.profileImage}
          />
        )}
        
        {/* 프로필 사진 공간 (연속된 메시지일 때) */}
        {!message.isUser && !showProfile && (
          <View style={styles.profileImagePlaceholder} />
        )}
        
        {/* 메시지 컨테이너 */}
        <View
          style={[
            styles.messageContainer,
            message.isUser ? styles.userMessage : styles.teacherMessage,
          ]}
        >
          {message.image && (
            <Image
              source={{ uri: message.image }}
              style={styles.messageImage}
              resizeMode="cover"
            />
          )}
          {message.text && (
            <Text style={[
              styles.messageText,
              message.isUser ? styles.userMessageText : styles.teacherMessageText,
            ]}>
              {message.text}
            </Text>
          )}
          <Text style={styles.messageTime}>
            {message.timestamp.toLocaleTimeString('ko-KR', { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </Text>
        </View>
        
        {/* 프로필 사진 (사용자 메시지에만 표시, 연속된 메시지가 아닐 때만) */}
        {message.isUser && showProfile && (
          <Image
            source={{ uri: 'https://i.pravatar.cc/150?img=5' }} // 사용자 프로필 이미지
            style={styles.profileImage}
          />
        )}
        
        {/* 프로필 사진 공간 (연속된 메시지일 때) */}
        {message.isUser && !showProfile && (
          <View style={styles.profileImagePlaceholder} />
        )}
      </View>
    );
  };
  
  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView 
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
      {/* 상단 헤더 */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        
        <View style={styles.headerInfo}>
          <Text style={styles.teacherName}>{consultation.teacherName}</Text>
          <Text style={styles.consultationType}>{consultation.consultationType}</Text>
        </View>
        
        <View style={styles.headerRight}>
          <View style={styles.timerContainer}>
            <Text style={[
              styles.timerText,
              remainingTime < 300 && styles.timerWarning // 5분 미만일 때 빨간색
            ]}>
              {formatTime(remainingTime)}
            </Text>
          </View>
          {/* 무당 전용 상담 종료 버튼 */}
          {global.userInfo?.role === 'shaman' && (
            <TouchableOpacity
              style={styles.endConsultationButton}
              onPress={handleEndConsultation}
            >
              <Text style={styles.endConsultationButtonText}>종료</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
      
      {/* 채팅 메시지 영역 */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.messagesContainer}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
      >
        {messages.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>
              {consultation.teacherName} 선생님과의 상담이 시작되었습니다.
            </Text>
            <Text style={styles.emptyStateSubtext}>
              궁금한 점을 자유롭게 질문해 주세요.
            </Text>
          </View>
        ) : (
          messages.map((message, index) => renderMessage(message, index))
        )}
      </ScrollView>
      
      {/* 하단 입력 영역 */}
      <View style={styles.inputContainer}>
        <View style={styles.inputRow}>
          <TouchableOpacity
            style={styles.attachButton}
            onPress={handleAttachImage}
            disabled={!isConsultationActive}
          >
            <Text style={styles.attachButtonText}>📷</Text>
          </TouchableOpacity>
          <TextInput
            style={styles.textInput}
            value={inputText}
            onChangeText={setInputText}
            placeholder="메시지를 입력하세요..."
            placeholderTextColor="#95A5A6"
            multiline
            maxLength={500}
            editable={isConsultationActive}
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              (!inputText.trim() || !isConsultationActive) && styles.sendButtonDisabled
            ]}
            onPress={handleSendMessage}
            disabled={!inputText.trim() || !isConsultationActive}
          >
            <Text style={styles.sendButtonText}>전송</Text>
          </TouchableOpacity>
        </View>
      </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backButton: {
    padding: 6,
    marginRight: 6,
  },
  backButtonText: {
    fontSize: 18,
    color: '#2D3561',
    fontWeight: '600',
  },
  headerInfo: {
    flex: 1,
  },
  teacherName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2D3561',
  },
  consultationType: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 1,
  },
  timerContainer: {
    backgroundColor: '#EBF0F7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  timerText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2D3561',
  },
  timerWarning: {
    color: '#EF4444',
  },
  messagesContainer: {
    flex: 1,
    paddingHorizontal: 12,
  },
  messagesContent: {
    paddingVertical: 12,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 30,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 6,
  },
  emptyStateSubtext: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
  },
  messageWrapper: {
    flexDirection: 'row',
    marginBottom: 8,
    alignItems: 'flex-end',
  },
  userMessageWrapper: {
    justifyContent: 'flex-end',
  },
  teacherMessageWrapper: {
    justifyContent: 'flex-start',
  },
  profileImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginHorizontal: 8,
  },
  profileImagePlaceholder: {
    width: 32,
    height: 32,
    marginHorizontal: 8,
  },
  messageContainer: {
    maxWidth: '70%',
  },
  userMessage: {
    backgroundColor: '#2D3561',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderBottomRightRadius: 4,
  },
  teacherMessage: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  messageText: {
    fontSize: 13,
    lineHeight: 18,
  },
  userMessageText: {
    color: '#FFFFFF',
  },
  teacherMessageText: {
    color: '#2D3561',
  },
  messageTime: {
    fontSize: 10,
    color: '#9CA3AF',
    marginTop: 3,
    textAlign: 'right',
  },
  messageImage: {
    width: 180,
    height: 120,
    borderRadius: 12,
    marginBottom: 8,
  },
  inputContainer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  attachButton: {
    padding: 8,
    marginRight: 6,
    backgroundColor: '#F3F4F6',
    borderRadius: 18,
  },
  attachButtonText: {
    fontSize: 16,
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 6,
    maxHeight: 80,
    fontSize: 13,
    color: '#2D3561',
  },
  sendButton: {
    backgroundColor: '#2D3561',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 18,
  },
  sendButtonDisabled: {
    backgroundColor: '#D1D5DB',
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  endConsultationButton: {
    backgroundColor: '#EF4444',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    alignItems: 'center',
  },
  endConsultationButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
});

export default ChatRoom;
