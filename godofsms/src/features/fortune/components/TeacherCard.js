import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Animated,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import { PanGestureHandler } from 'react-native-gesture-handler';
import LinearGradient from 'react-native-linear-gradient';

/**
 * TeacherCard 컴포넌트
 * 
 * 선생님 정보를 표시하는 카드 컴포넌트입니다.
 * @param {Object} teacher - 선생님 정보 객체
 * @param {Function} onPress - 카드 클릭 시 호출되는 함수
 * @param {Function} onDelete - 삭제 시 호출되는 함수 (master 권한일 때만)
 * @param {boolean} isMaster - master 권한 여부
 */
const TeacherCard = ({ teacher, onPress, onDelete, isMaster = false }) => {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [password, setPassword] = useState('');
  const translateX = useRef(new Animated.Value(0)).current;

  // 호환 필드 매핑 및 안전한 가격 계산
  const basePrice = typeof teacher?.price === 'number'
    ? teacher.price
    : (typeof teacher?.price_per_minute === 'number' ? teacher.price_per_minute : 0);
  const discountPercent = typeof teacher?.discount === 'number' ? teacher.discount : 0;
  const discountedPrice = discountPercent > 0
    ? Math.round(basePrice * (1 - discountPercent / 100))
    : basePrice;

  // 스와이프 핸들러
  const handlePanGestureEvent = Animated.event(
    [{ nativeEvent: { translationX: translateX } }],
    { useNativeDriver: false }
  );

  const handlePanStateChange = (event) => {
    if (event.nativeEvent.state === 5) { // END
      const { translationX } = event.nativeEvent;
      
      if (translationX < -40 && isMaster) {
        // 왼쪽으로 스와이프했을 때 삭제 버튼 표시
        Animated.spring(translateX, {
          toValue: -80,
          useNativeDriver: false,
          tension: 120,
          friction: 8,
        }).start();
      } else {
        // 원래 위치로 복귀
        Animated.spring(translateX, {
          toValue: 0,
          useNativeDriver: false,
          tension: 120,
          friction: 8,
        }).start();
      }
    }
  };

  const handleDeletePress = () => {
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = () => {
    if (password === '1111') {
      setShowDeleteModal(false);
      setPassword('');
      onDelete && onDelete(teacher.id);
      // 카드 위치 초기화
      Animated.spring(translateX, {
        toValue: 0,
        useNativeDriver: false,
      }).start();
    } else {
      Alert.alert('오류', '비밀번호가 올바르지 않습니다.');
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteModal(false);
    setPassword('');
    // 카드 위치 초기화
    Animated.spring(translateX, {
      toValue: 0,
      useNativeDriver: false,
    }).start();
  };

  return (
    <View style={styles.container}>
      {/* 삭제 버튼 (카드 뒤에 숨어있음) */}
      {isMaster && (
        <View style={styles.deleteButtonContainer}>
          <TouchableOpacity 
            style={styles.deleteButton}
            onPress={handleDeletePress}
            activeOpacity={0.8}
          >
            <Text style={styles.deleteIcon}>🗑️</Text>
            <Text style={styles.deleteButtonText}>삭제</Text>
          </TouchableOpacity>
        </View>
      )}
      
      {/* 메인 카드 */}
      <PanGestureHandler
        onGestureEvent={handlePanGestureEvent}
        onHandlerStateChange={handlePanStateChange}
        enabled={isMaster}
      >
        <Animated.View 
          style={[
            styles.teacherCard,
            { transform: [{ translateX }] }
          ]}
        >
          <TouchableOpacity 
            style={styles.cardContent}
            activeOpacity={0.7}
            onPress={() => onPress && onPress(teacher)}
          >
            <View style={styles.photoContainer}>
              <Image 
                source={teacher?.profile_image 
                  ? { uri: teacher.profile_image } 
                  : (teacher?.image ? teacher.image : require('../../../../assets/mainhoogi.png'))}
                style={styles.teacherPhoto} 
              />
              {discountPercent > 0 && (
                <View style={styles.discountBadge}>
                  <Text style={styles.discountBadgeText}>{discountPercent}%</Text>
                </View>
              )}
            </View>
            <View style={styles.teacherInfoContainer}>
              <View style={styles.teacherInfo}>
                <Text style={styles.teacherName}>{teacher.name}</Text>
                <Text style={styles.teacherLocation}>{teacher.location || '온라인'}</Text>
                <Text style={styles.teacherSpecialty}>{
                  Array.isArray(teacher?.specialties) && teacher.specialties.length > 0
                    ? teacher.specialties.join(', ')
                    : (teacher?.specialty || '타로, 사주')
                }</Text>
              </View>
              <View style={styles.priceContainer}>
                {discountPercent > 0 ? (
                  <View>
                    <Text style={styles.originalPrice}>
                      {basePrice.toLocaleString('ko-KR')}원
                    </Text>
                    <Text style={styles.price}>
                      {discountedPrice.toLocaleString('ko-KR')}원
                    </Text>
                  </View>
                ) : (
                  <Text style={styles.price}>
                    {basePrice.toLocaleString('ko-KR')}원
                  </Text>
                )}
              </View>
            </View>
          </TouchableOpacity>
        </Animated.View>
      </PanGestureHandler>

      {/* 삭제 확인 모달 */}
      <Modal
        visible={showDeleteModal}
        transparent={true}
        animationType="fade"
        onRequestClose={handleDeleteCancel}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>선생님 삭제</Text>
            <Text style={styles.modalMessage}>
              {teacher.name} 선생님을 삭제하시겠습니까?{'\n'}
              삭제를 위해 비밀번호를 입력해주세요.
            </Text>
            <TextInput
              style={styles.passwordInput}
              placeholder="비밀번호 입력"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={true}
              autoFocus={true}
            />
            <View style={styles.modalButtonContainer}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={handleDeleteCancel}
              >
                <Text style={styles.cancelButtonText}>취소</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.confirmButton}
                onPress={handleDeleteConfirm}
              >
                <Text style={styles.confirmButtonText}>삭제</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    marginBottom: 16,
    overflow: 'hidden',
  },
  deleteButtonContainer: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 80,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 0,
  },
  deleteButton: {
    backgroundColor: '#FF6B6B',
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    borderRadius: 12,
    marginRight: 16,
  },
  deleteIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  deleteButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  teacherCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    minHeight: 160,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    zIndex: 1,
    marginRight: 0,
  },
  cardContent: {
    flexDirection: 'row',
    padding: 16,
    flex: 1,
  },
  photoContainer: {
    position: 'relative',
  },
  teacherPhoto: {
    width: 140,
    height: 140,
    borderRadius: 12,
    backgroundColor: '#F5F7FA',
  },
  discountBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#FF6B6B',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  discountBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  teacherInfoContainer: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'space-between',
  },
  teacherInfo: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  teacherName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3561',
    marginBottom: 8,
  },
  teacherLocation: {
    fontSize: 14,
    color: '#7F8C8D',
    marginBottom: 4,
  },
  teacherSpecialty: {
    fontSize: 14,
    color: '#7F8C8D',
  },
  priceContainer: {
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F5F7FA',
  },
  originalPrice: {
    fontSize: 13,
    color: '#95A5A6',
    textDecorationLine: 'line-through',
    marginBottom: 4,
  },
  price: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3561',
  },
  // 모달 스타일
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    width: '80%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D3561',
    textAlign: 'center',
    marginBottom: 16,
  },
  modalMessage: {
    fontSize: 16,
    color: '#7F8C8D',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 24,
  },
  passwordInput: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 20,
    backgroundColor: '#F9FAFB',
  },
  modalButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginRight: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#6B7280',
    fontSize: 16,
    fontWeight: '600',
  },
  confirmButton: {
    flex: 1,
    backgroundColor: '#FF6B6B',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginLeft: 8,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default TeacherCard;

