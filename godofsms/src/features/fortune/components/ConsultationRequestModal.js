import React, { useState, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import ReservationModal from './ReservationModal';

/**
 * ConsultationRequestModal 컴포넌트
 *
 * 상담 신청 모달 컴포넌트입니다.
 * 전화상담, 채팅상담, 방문상담 중 하나를 선택할 수 있습니다.
 * 
 * @param {boolean} visible - 모달 표시 여부
 * @param {Object} teacher - 선생님 정보 객체
 * @param {Function} onClose - 모달 닫기 함수
 */
const ConsultationRequestModal = ({ visible, teacher, onClose }) => {
  const navigation = useNavigation();
  const [selectedType, setSelectedType] = useState(null);
  const [selectedDuration, setSelectedDuration] = useState(null);
  const [reservationModalVisible, setReservationModalVisible] = useState(false);
  const scrollViewRef = useRef(null);

  if (!teacher) return null;

  // 기본 가격 (60분 기준)
  const basePrice = 70000;
  
  // 할인율 적용 (선생님이 할인율이 있으면 30% 할인)
  const discountRate = teacher.discount > 0 ? 0.3 : 0;
  const discountedBasePrice = Math.floor(basePrice * (1 - discountRate));

  // 시간별 가격 계산 (60분 기준)
  const getPriceByDuration = (duration) => {
    const pricePerMinute = discountedBasePrice / 60;
    return Math.floor(pricePerMinute * duration);
  };

  // 상담 유형 데이터
  const consultationTypes = [
    {
      id: 'phone',
      title: '전화상담',
      description: '전화로 진행하는 상담',
      icon: '📞',
      color: '#2D3561',
      durations: [20, 40, 60],
    },
    {
      id: 'chat',
      title: '채팅상담',
      description: '메시지로 진행하는 상담',
      icon: '💬',
      color: '#27AE60',
      durations: [20, 40, 60],
    },
    {
      id: 'visit',
      title: '방문상담',
      description: '직접 방문하는 상담',
      icon: '🏠',
      color: '#E67E22',
      durations: [60], // 방문상담은 60분만 가능
    },
  ];

  // 선택된 상담 유형의 시간 옵션
  const selectedTypeData = consultationTypes.find(type => type.id === selectedType);
  const durationOptions = selectedTypeData ? selectedTypeData.durations : [];

  // 시간 선택 시 스크롤하는 함수
  const handleDurationSelect = (duration) => {
    setSelectedDuration(duration);
    // 시간 선택 후 예약하기 버튼까지 스크롤
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  // 상담 신청 핸들러
  // 예약하기 핸들러
  const handleReservationRequest = () => {
    if (!selectedType) {
      Alert.alert('알림', '상담 유형을 선택해주세요.');
      return;
    }
    if (!selectedDuration) {
      Alert.alert('알림', '상담 시간을 선택해주세요.');
      return;
    }

    // 예약 모달 열기
    setReservationModalVisible(true);
  };

  // 예약 확정 핸들러
  const handleConfirmReservation = (reservationData) => {
    console.log('예약 확정 데이터:', reservationData);
    
    // 로그인 필요 시 로그인 화면으로 이동
    if (reservationData === 'login_required') {
      onClose(); // 상담신청 모달 닫기
      navigation.navigate('Login');
      return;
    }
    
    // 즉시 모든 모달 상태 초기화
    setReservationModalVisible(false);
    setSelectedType(null);
    setSelectedDuration(null);
    
    // 여기서 실제 예약 API 호출
    Alert.alert('예약 완료', '예약이 성공적으로 완료되었습니다!', [
      {
        text: '확인',
        onPress: () => {
          // 상담내역 탭으로 이동
          navigation.navigate('Consultation');
          // 모달 닫기는 Alert 확인 후에 실행
          onClose();
        }
      }
    ]);
  };

  // 예약 모달 닫기
  const handleCloseReservationModal = () => {
    setReservationModalVisible(false);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {/* 헤더 */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>상담 신청</Text>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView 
            ref={scrollViewRef}
            style={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            bounces={true}
          >

          {/* 선생님 정보 */}
          <View style={styles.teacherInfo}>
            <Image
              source={teacher.profile_image ? { uri: teacher.profile_image } : require('../../../../assets/mainhoogi.png')}
              style={styles.teacherImage}
            />
            <View style={styles.teacherDetails}>
              <Text style={styles.teacherName}>{teacher.name} 선생님</Text>
              <Text style={styles.teacherLocation}>📍 {teacher.location || '온라인'}</Text>
              <Text style={styles.teacherSpecialty}>🔮 {teacher.specialties ? teacher.specialties.join(', ') : '타로, 사주'}</Text>
            </View>
          </View>

          {/* 상담 유형 선택 */}
          <View style={styles.consultationTypes}>
            <Text style={styles.sectionTitle}>상담 유형을 선택해주세요</Text>
            
            {consultationTypes.map((type) => (
              <TouchableOpacity
                key={type.id}
                style={[
                  styles.consultationTypeCard,
                  selectedType === type.id && styles.selectedCard,
                ]}
                onPress={() => {
                  setSelectedType(type.id);
                  // 방문상담을 선택하면 자동으로 60분 선택
                  if (type.id === 'visit') {
                    setSelectedDuration(60);
                  } else {
                    setSelectedDuration(null); // 다른 상담 유형은 시간 선택 초기화
                  }
                }}
                activeOpacity={0.7}
              >
                <View style={styles.typeHeader}>
                  <Text style={styles.typeIcon}>{type.icon}</Text>
                  <View style={styles.typeInfo}>
                    <Text style={styles.typeTitle}>{type.title}</Text>
                    <Text style={styles.typeDescription}>{type.description}</Text>
                  </View>
                  <View style={styles.typePrice}>
                    <Text style={styles.priceText}>
                      {getPriceByDuration(60).toLocaleString('ko-KR')}원
                    </Text>
                    <Text style={styles.durationText}>60분 기준</Text>
                  </View>
                </View>
                
                {selectedType === type.id && (
                  <View style={[styles.selectedIndicator, { backgroundColor: type.color }]}>
                    <Text style={styles.selectedText}>선택됨</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* 시간 선택 섹션 (방문상담이 아닐 때만 표시) */}
          {selectedType && selectedType !== 'visit' && (
            <View style={styles.durationSection}>
              <Text style={styles.sectionTitle}>상담 시간을 선택해주세요</Text>
              <View style={styles.durationOptions}>
                {durationOptions.map((duration) => (
                  <TouchableOpacity
                    key={duration}
                    style={[
                      styles.durationCard,
                      selectedDuration === duration && styles.selectedDurationCard,
                    ]}
                    onPress={() => handleDurationSelect(duration)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.durationText}>{duration}분</Text>
                    <Text style={styles.durationPrice}>
                      {getPriceByDuration(duration).toLocaleString('ko-KR')}원
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* 예약하기 버튼 (시간을 선택했을 때 표시) */}
          {selectedType && selectedDuration && (
            <View style={styles.reservationSection}>
              <TouchableOpacity
                style={styles.reservationButton}
                onPress={handleReservationRequest}
                activeOpacity={0.8}
              >
                <Text style={styles.reservationButtonText}>📅 예약하기</Text>
              </TouchableOpacity>
            </View>
          )}

          </ScrollView>
        </View>
      </View>

      {/* 예약 모달 */}
      <ReservationModal
        visible={reservationModalVisible}
        teacher={teacher}
        consultationInfo={{
          type: selectedTypeData?.title || '',
          duration: selectedDuration,
          price: getPriceByDuration(selectedDuration),
        }}
        onClose={handleCloseReservationModal}
        onConfirm={handleConfirmReservation}
      />
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%', // 높이를 90%로 증가
    minHeight: '60%', // 최소 높이 설정
  },
  scrollContent: {
    // flex: 1 제거 - ScrollView가 내용에 맞게 크기 조정되도록 함
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F7FA',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D3561',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F5F7FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 18,
    color: '#2D3561',
    fontWeight: '600',
  },
  teacherInfo: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingVertical: 20,
    backgroundColor: '#FAFBFC',
    borderBottomWidth: 1,
    borderBottomColor: '#F5F7FA',
  },
  teacherImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F5F7FA',
  },
  teacherDetails: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'center',
  },
  teacherName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3561',
    marginBottom: 4,
  },
  teacherLocation: {
    fontSize: 14,
    color: '#7F8C8D',
    marginBottom: 2,
  },
  teacherSpecialty: {
    fontSize: 14,
    color: '#7F8C8D',
  },
  consultationTypes: {
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3561',
    marginBottom: 16,
  },
  consultationTypeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#F5F7FA',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  selectedCard: {
    borderColor: '#2D3561',
    backgroundColor: '#F8F9FF',
  },
  typeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  typeInfo: {
    flex: 1,
  },
  typeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3561',
    marginBottom: 4,
  },
  typeDescription: {
    fontSize: 14,
    color: '#7F8C8D',
  },
  typePrice: {
    alignItems: 'flex-end',
  },
  priceText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D3561',
    marginBottom: 2,
  },
  durationText: {
    fontSize: 12,
    color: '#95A5A6',
  },
  selectedIndicator: {
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignItems: 'center',
  },
  selectedText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  buttonContainer: {
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  requestButton: {
    backgroundColor: '#2D3561',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  disabledButton: {
    backgroundColor: '#E8EBED',
    shadowOpacity: 0,
    elevation: 0,
  },
  requestButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  disabledButtonText: {
    color: '#95A5A6',
  },
  // 시간 선택 스타일
  durationSection: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 12, // 하단 패딩을 20에서 12로 줄임
    borderTopWidth: 1,
    borderTopColor: '#F5F7FA',
  },
  durationOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  durationCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 4,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#F5F7FA',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  selectedDurationCard: {
    borderColor: '#2D3561',
    backgroundColor: '#F8F9FF',
  },
  durationText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3561',
    marginBottom: 4,
  },
  durationPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2D3561',
  },
  // 예약하기 버튼 스타일
  reservationSection: {
    paddingHorizontal: 24,
    paddingTop: 12,    // 상단 패딩을 16에서 12로 줄임
    paddingBottom: 40, // 하단 패딩을 16에서 20으로 늘림
    borderTopWidth: 1,
    borderTopColor: '#F5F7FA',
  },
  reservationButton: {
    backgroundColor: '#F8F9FF',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#2D3561',
    borderStyle: 'dashed',
  },
  reservationButtonText: {
    color: '#2D3561',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ConsultationRequestModal;
