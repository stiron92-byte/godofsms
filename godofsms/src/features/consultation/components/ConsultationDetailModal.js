import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Alert,
} from 'react-native';
import { reviewService } from '../../../services/reviewService';

/**
 * ConsultationDetailModal 컴포넌트
 *
 * 완료된 상담의 상세 내용을 표시하는 모달 컴포넌트입니다.
 * @param {boolean} visible - 모달 표시 여부
 * @param {Object} consultation - 상담 정보 객체
 * @param {Function} onClose - 모달 닫기 함수
 */
const ConsultationDetailModal = ({ visible, consultation, onClose, userRole }) => {
  // 별점 상태 (1-5)
  const [rating, setRating] = useState(0);
  // 후기 텍스트 상태
  const [reviewText, setReviewText] = useState('');
  // 작성 완료된 후기(당장 화면에 반영)
  const [submittedReview, setSubmittedReview] = useState(null);

  if (!consultation) return null;

  // 당일 예약인지 확인
  const checkIsTodayReservation = () => {
    if (!consultation.date) return false;
    const today = new Date();
    const reservationDate = new Date(consultation.date);
    
    return today.getFullYear() === reservationDate.getFullYear() &&
           today.getMonth() === reservationDate.getMonth() &&
           today.getDate() === reservationDate.getDate();
  };

  // 예약일시 3시간 전인지 확인
  const checkIsWithin3Hours = () => {
    if (!consultation.date || !consultation.time) return false;
    
    const now = new Date();
    const reservationDateTime = new Date(`${consultation.date}T${consultation.time}:00`);
    const timeDiff = reservationDateTime.getTime() - now.getTime();
    const hoursDiff = timeDiff / (1000 * 60 * 60);
    
    return hoursDiff <= 3 && hoursDiff >= 0;
  };

  const isTodayReservation = checkIsTodayReservation();
  const isWithin3Hours = checkIsWithin3Hours();

  // 별 클릭 핸들러
  const handleStarPress = (starIndex) => {
    setRating(starIndex);
  };

  // 예약 취소 핸들러
  const handleCancelReservation = () => {
    if (isTodayReservation) {
      Alert.alert('알림', '당일 예약은 취소할 수 없습니다.');
      return;
    }

    Alert.alert(
      '예약을 취소하시겠습니까?', 
      '취소된 예약은 철회할 수 없습니다. 정말로 취소하시겠습니까?',
      [
        {
          text: '아니오',
          style: 'cancel',
        },
        {
          text: '예, 취소합니다',
          style: 'destructive',
          onPress: () => {
            console.log('예약 취소:', consultation.id);
            // TODO: API 호출하여 예약 취소
            Alert.alert('완료', '예약이 취소되었습니다.');
            onClose(); // 모달창 닫기
          },
        },
      ]
    );
  };

  

  // 후기 작성 핸들러
  const handleSubmitReview = async () => {
    if (rating === 0) {
      Alert.alert('알림', '별점을 선택해주세요.');
      return;
    }
    if (reviewText.trim() === '') {
      Alert.alert('알림', '후기 내용을 입력해주세요.');
      return;
    }

    const res = await reviewService.createReview({
      consultationId: consultation.consultationId || consultation.id,
      rating,
      comment: reviewText.trim(),
    });

    if (!res.success) {
      Alert.alert('실패', '후기를 저장하지 못했습니다. 잠시 후 다시 시도해주세요.');
      return;
    }

    Alert.alert('완료', '후기가 작성되었습니다!');
    setSubmittedReview(reviewText.trim());
    // 폼 초기화
    setRating(0);
    setReviewText('');
  };


  // 별점 렌더링
  const renderStars = () => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <TouchableOpacity
          key={i}
          onPress={() => handleStarPress(i)}
          activeOpacity={0.7}
          style={styles.starButton}
        >
          <Text style={styles.starIcon}>
            {i <= rating ? '⭐️' : '☆'}
          </Text>
        </TouchableOpacity>
      );
    }
    return stars;
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={onClose}
        />
        <View style={styles.modalContainer}>
          {/* 닫기 버튼 */}
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>

          <ScrollView
            style={styles.modalScrollContent}
            contentContainerStyle={styles.modalScrollContentContainer}
            showsVerticalScrollIndicator={false}
            bounces={true}
          >
            {/* 선생님 정보 */}
            <View style={styles.modalHeader}>
              <Image
                source={{ uri: consultation.teacherImage }}
                style={styles.modalTeacherImage}
              />
              <View style={styles.modalHeaderInfo}>
                <Text style={styles.modalTeacherName}>
                  {userRole === 'shaman' ? consultation.teacherName : `${consultation.teacherName} 선생님`}
                </Text>
                {userRole === 'shaman' && consultation.teacherAge && (
                  <Text style={styles.modalConsultationType}>
                    {consultation.teacherAge}세
                  </Text>
                )}
                <Text style={styles.modalConsultationType}>
                  {consultation.type}
                </Text>
                <Text style={styles.modalDate}>
                  {consultation.date} {consultation.time}
                </Text>
              </View>
            </View>

            {/* 상담 내용 또는 예약 정보 */}
            <View style={styles.modalSection}>
              <Text style={styles.modalSectionTitle}>
                {consultation.status === 'reserved' ? '예약 정보' : '상담 내용'}
              </Text>
              {consultation.status === 'reserved' ? (
                <View style={styles.reservationInfo}>
                  <View style={styles.reservationRow}>
                    <Text style={styles.reservationLabel}>상담 유형:</Text>
                    <Text style={styles.reservationValue}>{consultation.consultationType}</Text>
                  </View>
                  <View style={styles.reservationRow}>
                    <Text style={styles.reservationLabel}>상담 일시:</Text>
                    <Text style={styles.reservationValue}>{consultation.date} {consultation.time}</Text>
                  </View>
                  <View style={styles.reservationRow}>
                    <Text style={styles.reservationLabel}>상담 비용:</Text>
                    <Text style={styles.reservationValue}>{consultation.price?.toLocaleString()}원</Text>
                  </View>
                  <View style={styles.reservationRow}>
                    <Text style={styles.reservationLabel}>상담 상태:</Text>
                    <Text style={[styles.reservationValue, styles.reservationStatus]}>예약됨</Text>
                  </View>
                  
                  {/* 고객 기본정보 (무당 role이고 예약 3시간 전일 때만 표시) */}
                  {userRole === 'shaman' && (
                    <View style={styles.customerInfoSection}>
                      <Text style={styles.customerInfoTitle}>고객 기본정보</Text>
                      <View style={[
                        styles.customerInfo,
                        !isWithin3Hours && styles.blurredContent
                      ]}>
                        <View style={styles.reservationRow}>
                          <Text style={styles.reservationLabel}>생년월일:</Text>
                          <Text style={styles.reservationValue}>
                            {isWithin3Hours ? '1990년 5월 15일' : '●●●●년 ●●월 ●●일'}
                          </Text>
                        </View>
                        <View style={styles.reservationRow}>
                          <Text style={styles.reservationLabel}>성별:</Text>
                          <Text style={styles.reservationValue}>
                            {isWithin3Hours ? '여성' : '●●'}
                          </Text>
                        </View>
                        <View style={styles.reservationRow}>
                          <Text style={styles.reservationLabel}>태어난 시간:</Text>
                          <Text style={styles.reservationValue}>
                            {isWithin3Hours ? '오전 8시 30분' : '●●시 ●●분'}
                          </Text>
                        </View>
                      </View>
                      {!isWithin3Hours && (
                        <Text style={styles.blurNotice}>
                          예약 3시간 전부터 고객 정보를 확인할 수 있습니다.
                        </Text>
                      )}
                    </View>
                  )}
                  
                  <View style={styles.reservationNote}>
                    <Text style={styles.reservationNoteText}>
                      예약된 상담입니다. 상담 시간에 맞춰 준비해주세요.
                    </Text>
                  </View>
                </View>
              ) : (
                <Text style={styles.modalContent}>
                  {consultation.consultationContent || '상담 내용이 기록되지 않았습니다.'}
                </Text>
              )}
            </View>

            {/* 후기 섹션 (완료된 상담에만 표시) */}
            {consultation.status === 'completed' && (
              <View style={styles.modalSection}>
              {(consultation.review || submittedReview) ? (
                // 후기가 이미 작성된 경우
                <>
                  <Text style={styles.modalSectionTitle}>
                    {userRole === 'shaman' ? '내가 받은 후기' : '내가 작성한 후기'}
                  </Text>
                  <View style={styles.modalReviewBox}>
                    <Text style={styles.modalReviewText}>
                      {submittedReview || consultation.review}
                    </Text>
                  </View>
                </>
              ) : (
                // 후기가 작성되지 않은 경우
                <>
                  <Text style={styles.modalSectionTitle}>후기 남기기</Text>
                  
                  {/* 별점 */}
                  <View style={styles.ratingContainer}>
                    <Text style={styles.ratingLabel}>별점을 선택해주세요</Text>
                    <View style={styles.starsContainer}>
                      {renderStars()}
                    </View>
                  </View>

                  {/* 후기 입력 */}
                  <View style={styles.reviewInputContainer}>
                    <Text style={styles.inputLabel}>후기 내용</Text>
                    <TextInput
                      style={styles.reviewTextArea}
                      multiline
                      numberOfLines={6}
                      placeholder="선생님과의 상담은 어떠셨나요? 솔직한 후기를 남겨주세요."
                      placeholderTextColor="#95A5A6"
                      value={reviewText}
                      onChangeText={setReviewText}
                      textAlignVertical="top"
                    />
                  </View>

                  {/* 후기 작성 버튼 */}
                  <TouchableOpacity
                    style={styles.submitReviewButton}
                    onPress={handleSubmitReview}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.submitReviewButtonText}>후기 작성</Text>
                  </TouchableOpacity>
                </>
              )}
              </View>
            )}


            {/* 상담료 */}
            <View style={styles.modalSection}>
              <View style={styles.modalPriceRow}>
                <Text style={styles.modalPriceLabel}>상담료</Text>
                <Text style={styles.modalPriceValue}>
                  {consultation.price.toLocaleString('ko-KR')}원
                </Text>
              </View>
            </View>

            {/* 예약취소 버튼 (예약된 상담에만 표시) */}
            {consultation.status === 'reserved' && (
              <View style={styles.cancelButtonContainer}>
                <TouchableOpacity
                  style={[
                    styles.cancelButton,
                    isTodayReservation && styles.cancelButtonDisabled
                  ]}
                  onPress={handleCancelReservation}
                  disabled={isTodayReservation}
                  activeOpacity={0.7}
                >
                  <Text style={[
                    styles.cancelButtonText,
                    isTodayReservation && styles.cancelButtonTextDisabled
                  ]}>
                    {isTodayReservation ? '당일 예약은 취소할 수 없습니다' : '예약 취소'}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '92%',
    maxHeight: '92%',
    overflow: 'hidden',
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  closeButtonText: {
    fontSize: 20,
    color: '#2D3561',
    fontWeight: '600',
  },
  modalScrollContent: {
    flex: 1,
  },
  modalScrollContentContainer: {
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    padding: 24,
    paddingTop: 32,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F7FA',
    backgroundColor: '#FAFBFC',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  modalTeacherImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F5F7FA',
  },
  modalHeaderInfo: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'center',
  },
  modalTeacherName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D3561',
    marginBottom: 6,
  },
  modalConsultationType: {
    fontSize: 15,
    color: '#7F8C8D',
    marginBottom: 4,
  },
  modalDate: {
    fontSize: 14,
    color: '#95A5A6',
  },
  modalSection: {
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F7FA',
  },
  modalSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D3561',
    marginBottom: 12,
  },
  modalContent: {
    fontSize: 15,
    color: '#4A5568',
    lineHeight: 24,
  },
  modalReviewBox: {
    backgroundColor: '#F5F7FA',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2D3561',
  },
  modalReviewText: {
    fontSize: 15,
    color: '#4A5568',
    lineHeight: 22,
  },
  modalPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F5F7FA',
    padding: 16,
    borderRadius: 12,
  },
  modalPriceLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3561',
  },
  modalPriceValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D3561',
  },
  // 별점 스타일
  ratingContainer: {
    marginBottom: 24,
  },
  ratingLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3561',
    marginBottom: 12,
  },
  starsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  starButton: {
    padding: 4,
  },
  starIcon: {
    fontSize: 36,
  },
  // 후기 입력 스타일
  reviewInputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3561',
    marginBottom: 8,
  },
  reviewTextArea: {
    backgroundColor: '#F5F7FA',
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    color: '#4A5568',
    minHeight: 120,
    borderWidth: 1,
    borderColor: '#E8EBED',
  },
  // 후기 작성 버튼
  submitReviewButton: {
    backgroundColor: '#2D3561',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  submitReviewButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  // 예약 정보 스타일
  reservationInfo: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E8EBED',
  },
  reservationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  reservationLabel: {
    fontSize: 15,
    color: '#6B7280',
    fontWeight: '500',
  },
  reservationValue: {
    fontSize: 15,
    color: '#2D3561',
    fontWeight: '600',
  },
  reservationStatus: {
    color: '#3B82F6',
    fontWeight: '700',
  },
  reservationNote: {
    marginTop: 8,
    padding: 12,
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#3B82F6',
  },
  reservationNoteText: {
    fontSize: 14,
    color: '#1E40AF',
    lineHeight: 20,
  },
  customerInfoSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  customerInfoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3561',
    marginBottom: 12,
  },
  customerInfo: {
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  blurredContent: {
    opacity: 0.3,
  },
  blurNotice: {
    fontSize: 11,
    color: '#9CA3AF',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  // 예약취소 버튼 스타일
  cancelButtonContainer: {
    padding: 16,
    paddingTop: 8,
  },
  cancelButton: {
    backgroundColor: '#EF4444',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  cancelButtonDisabled: {
    backgroundColor: '#E5E7EB',
    shadowOpacity: 0,
    elevation: 0,
  },
  cancelButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  cancelButtonTextDisabled: {
    color: '#9CA3AF',
  },
});

export default ConsultationDetailModal;

