import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Image,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';

/**
 * RegistrationModal 컴포넌트
 *
 * 점사 등록을 위한 모달 컴포넌트입니다.
 * @param {boolean} visible - 모달 표시 여부
 * @param {Function} onClose - 모달 닫기 함수
 * @param {Function} onSubmit - 등록 완료 함수
 */
const RegistrationModal = ({ visible, onClose, onSubmit }) => {
  // 등록 데이터 상태
  const [formData, setFormData] = useState({
    name: '',
    specialty: '',
    price: '70000',
    discountRate: 0,
    introduction: '',
    image: null,
    introImages: [],
    introVideos: [],
  });

  // 전문 분야 옵션
  const specialtyOptions = [
    '사주',
    '타로',
    '관상',
    '손금',
    '궁합',
    '운세',
    '꿈해몽',
    '기타'
  ];

  // 분야 선택 모달 상태
  const [specialtyModalVisible, setSpecialtyModalVisible] = useState(false);

  // 미디어 선택 핸들러
  const handleMediaPicker = (type, mediaType) => {
    const options = {
      mediaType: mediaType, // 'photo' 또는 'video'
      quality: 0.8,
      maxWidth: 800,
      maxHeight: 800,
    };

    launchImageLibrary(options, (response) => {
      if (response.didCancel || response.error) {
        return;
      }

      if (type === 'profile') {
        setFormData(prev => ({
          ...prev,
          image: response.assets[0].uri
        }));
      } else if (type === 'introImage') {
        setFormData(prev => ({
          ...prev,
          introImages: [...prev.introImages, response.assets[0].uri]
        }));
      } else if (type === 'introVideo') {
        setFormData(prev => ({
          ...prev,
          introVideos: [...prev.introVideos, response.assets[0].uri]
        }));
      }
    });
  };

  // 폼 제출 핸들러
  const handleSubmit = () => {
    // 필수 필드 검증
    if (!formData.name.trim()) {
      Alert.alert('오류', '이름을 입력해주세요.');
      return;
    }
    if (!formData.specialty.trim()) {
      Alert.alert('오류', '전문 분야를 선택해주세요.');
      return;
    }

    // 등록 데이터 전달
    onSubmit({
      ...formData,
      price: parseInt(formData.price),
      location: '전국', // 기본값으로 설정
    });
  };

  // 모달 닫기 핸들러
  const handleClose = () => {
    // 폼 데이터 초기화
    setFormData({
      name: '',
      specialty: '',
      price: '70000',
      discountRate: 0,
      introduction: '',
      image: null,
      introImages: [],
      introVideos: [],
    });
    setSpecialtyModalVisible(false);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <View style={styles.container}>
        {/* 헤더 */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleClose} style={styles.cancelButton}>
            <Text style={styles.cancelButtonText}>취소</Text>
          </TouchableOpacity>
          <Text style={styles.title}>점사 등록</Text>
          <TouchableOpacity onPress={handleSubmit} style={styles.submitButton}>
            <Text style={styles.submitButtonText}>등록</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* 배경 이미지 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>배경 이미지</Text>
            <TouchableOpacity 
              style={styles.imageContainer}
              onPress={() => handleMediaPicker('profile', 'photo')}
            >
              {formData.image ? (
                <Image source={{ uri: formData.image }} style={styles.backgroundImage} />
              ) : (
                <View style={styles.placeholderImage}>
                  <Text style={styles.placeholderText}>+ 배경 이미지 추가</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* 기본 정보 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>기본 정보</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>이름 *</Text>
              <TextInput
                style={styles.input}
                value={formData.name}
                onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
                placeholder="이름을 입력해주세요"
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>전문 분야 *</Text>
              <TouchableOpacity 
                style={styles.specialtySelector}
                onPress={() => setSpecialtyModalVisible(true)}
              >
                <Text style={[styles.specialtyText, !formData.specialty && styles.placeholderText]}>
                  {formData.specialty || '전문 분야를 선택해주세요'}
                </Text>
                <Text style={styles.arrowText}>▼</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* 가격 정보 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>가격 정보</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>기본 상담료 (원)</Text>
              <TextInput
                style={styles.input}
                value={formData.price}
                onChangeText={(text) => setFormData(prev => ({ ...prev, price: text }))}
                placeholder="70000"
                placeholderTextColor="#999"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>할인율 (%)</Text>
              <View style={styles.sliderContainer}>
                <View style={styles.sliderControls}>
                  <TouchableOpacity
                    style={[styles.sliderButton, formData.discountRate <= 0 && styles.sliderButtonDisabled]}
                    onPress={() => {
                      if (formData.discountRate > 0) {
                        setFormData(prev => ({ ...prev, discountRate: prev.discountRate - 5 }));
                      }
                    }}
                    disabled={formData.discountRate <= 0}
                  >
                    <Text style={[styles.sliderButtonText, formData.discountRate <= 0 && styles.sliderButtonTextDisabled]}>-</Text>
                  </TouchableOpacity>
                  
                  <Text style={styles.sliderValue}>{formData.discountRate}%</Text>
                  
                  <TouchableOpacity
                    style={[styles.sliderButton, formData.discountRate >= 50 && styles.sliderButtonDisabled]}
                    onPress={() => {
                      if (formData.discountRate < 50) {
                        setFormData(prev => ({ ...prev, discountRate: prev.discountRate + 5 }));
                      }
                    }}
                    disabled={formData.discountRate >= 50}
                  >
                    <Text style={[styles.sliderButtonText, formData.discountRate >= 50 && styles.sliderButtonTextDisabled]}>+</Text>
                  </TouchableOpacity>
                </View>
                
                <View style={styles.sliderTrack}>
                  <View 
                    style={[styles.sliderFill, { width: `${formData.discountRate * 2}%` }]} 
                  />
                </View>
              </View>
              
              {/* 가격 계산 표시 */}
              <View style={styles.priceCalculation}>
                <View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>기본 상담료:</Text>
                  <Text style={styles.priceValue}>{parseInt(formData.price).toLocaleString()}원</Text>
                </View>
                <View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>할인된 가격:</Text>
                  <Text style={styles.discountedPrice}>
                    {Math.round(parseInt(formData.price) * (1 - formData.discountRate / 100)).toLocaleString()}원
                  </Text>
                </View>
                <View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>선생님 수익:</Text>
                  <Text style={styles.profitPrice}>
                    {Math.round(parseInt(formData.price) * (1 - formData.discountRate / 100) * 0.7).toLocaleString()}원
                  </Text>
                </View>
              </View>
              
              <Text style={styles.discountNote}>
                할인율은 50%를 부담하게 됩니다
              </Text>
            </View>
          </View>

          {/* 자기소개 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>자기소개</Text>
            
            {/* 텍스트 영역 */}
            <TextInput
              style={styles.textArea}
              value={formData.introduction}
              onChangeText={(text) => setFormData(prev => ({ ...prev, introduction: text }))}
              placeholder="자신을 소개해주세요..."
              placeholderTextColor="#999"
              multiline
              numberOfLines={6}
            />
            
            {/* 첨부된 미디어 표시 */}
            {(formData.introImages.length > 0 || formData.introVideos.length > 0) && (
              <View style={styles.mediaList}>
                {formData.introImages.map((image, index) => (
                  <View key={`img-${index}`} style={styles.mediaItem}>
                    <Image source={{ uri: image }} style={styles.mediaPreview} />
                    <TouchableOpacity
                      style={styles.removeMediaButton}
                      onPress={() => {
                        setFormData(prev => ({
                          ...prev,
                          introImages: prev.introImages.filter((_, i) => i !== index)
                        }));
                      }}
                    >
                      <Text style={styles.removeMediaText}>×</Text>
                    </TouchableOpacity>
                  </View>
                ))}
                {formData.introVideos.map((video, index) => (
                  <View key={`vid-${index}`} style={styles.mediaItem}>
                    <View style={styles.videoPreview}>
                      <Text style={styles.videoIcon}>🎥</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.removeMediaButton}
                      onPress={() => {
                        setFormData(prev => ({
                          ...prev,
                          introVideos: prev.introVideos.filter((_, i) => i !== index)
                        }));
                      }}
                    >
                      <Text style={styles.removeMediaText}>×</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
            
            {/* 미디어 첨부 버튼들 */}
            <View style={styles.mediaButtons}>
              <TouchableOpacity 
                style={styles.mediaButton}
                onPress={() => handleMediaPicker('introImage', 'photo')}
              >
                <Text style={styles.mediaButtonText}>📷 사진 추가</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.mediaButton}
                onPress={() => handleMediaPicker('introVideo', 'video')}
              >
                <Text style={styles.mediaButtonText}>🎥 영상 추가</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
      
      {/* 전문 분야 선택 모달 */}
      <Modal
        visible={specialtyModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setSpecialtyModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.specialtyModal}>
            <Text style={styles.specialtyModalTitle}>전문 분야 선택</Text>
            <ScrollView style={styles.specialtyList}>
              {specialtyOptions.map((option, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.specialtyOption}
                  onPress={() => {
                    setFormData(prev => ({ ...prev, specialty: option }));
                    setSpecialtyModalVisible(false);
                  }}
                >
                  <Text style={styles.specialtyOptionText}>{option}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity
              style={styles.specialtyCloseButton}
              onPress={() => setSpecialtyModalVisible(false)}
            >
              <Text style={styles.specialtyCloseButtonText}>닫기</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  cancelButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3561',
  },
  submitButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  submitButtonText: {
    fontSize: 16,
    color: '#6B73FF',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3561',
    marginBottom: 16,
  },
  imageContainer: {
    marginBottom: 16,
  },
  backgroundImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
  },
  placeholderImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    backgroundColor: '#F5F7FA',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
  },
  placeholderText: {
    fontSize: 16,
    color: '#999',
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2D3561',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#2D3561',
  },
  textArea: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#2D3561',
    textAlignVertical: 'top',
    minHeight: 120,
    backgroundColor: '#F9F9F9',
  },
  addImageButton: {
    borderWidth: 1,
    borderColor: '#6B73FF',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  addImageButtonText: {
    color: '#6B73FF',
    fontSize: 16,
    fontWeight: '500',
  },
  imageList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  introImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  // 전문 분야 선택기 스타일
  specialtySelector: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  specialtyText: {
    fontSize: 16,
    color: '#2D3561',
  },
  arrowText: {
    fontSize: 12,
    color: '#999',
  },
  // 슬라이더 스타일
  sliderContainer: {
    marginVertical: 8,
  },
  sliderControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sliderButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6B73FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sliderButtonDisabled: {
    backgroundColor: '#E0E0E0',
  },
  sliderButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  sliderButtonTextDisabled: {
    color: '#999',
  },
  sliderValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B73FF',
    textAlign: 'center',
    minWidth: 50,
  },
  sliderTrack: {
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    position: 'relative',
  },
  sliderFill: {
    height: '100%',
    backgroundColor: '#6B73FF',
    borderRadius: 4,
  },
  // 가격 계산 스타일
  priceCalculation: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  priceLabel: {
    fontSize: 14,
    color: '#666',
  },
  priceValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  discountedPrice: {
    fontSize: 16,
    color: '#6B73FF',
    fontWeight: '600',
  },
  profitPrice: {
    fontSize: 16,
    color: '#28A745',
    fontWeight: '600',
  },
  discountNote: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginTop: 8,
  },
  // 미디어 버튼 스타일
  mediaButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  mediaButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#6B73FF',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  mediaButtonText: {
    color: '#6B73FF',
    fontSize: 14,
    fontWeight: '500',
  },
  // 미디어 리스트 스타일
  mediaList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  mediaItem: {
    alignItems: 'center',
  },
  mediaPreview: {
    width: 60,
    height: 60,
    borderRadius: 8,
  },
  videoPreview: {
    width: 60,
    height: 60,
    backgroundColor: '#F5F7FA',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoIcon: {
    fontSize: 20,
  },
  mediaType: {
    fontSize: 10,
    color: '#666',
    marginTop: 4,
  },
  // 인라인 미디어 스타일
  introContainer: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    backgroundColor: '#F9F9F9',
    minHeight: 200,
  },
  inlineMediaList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 8,
    gap: 8,
  },
  inlineMediaItem: {
    position: 'relative',
  },
  inlineMediaPreview: {
    width: 50,
    height: 50,
    borderRadius: 6,
  },
  inlineVideoPreview: {
    width: 50,
    height: 50,
    backgroundColor: '#E0E0E0',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeMediaButton: {
    position: 'absolute',
    top: -5,
    right: -5,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FF6B6B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeMediaText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  // 전문 분야 모달 스타일
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  specialtyModal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    width: '80%',
    maxHeight: '60%',
  },
  specialtyModalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3561',
    textAlign: 'center',
    marginBottom: 16,
  },
  specialtyList: {
    maxHeight: 200,
  },
  specialtyOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  specialtyOptionText: {
    fontSize: 16,
    color: '#2D3561',
  },
  specialtyCloseButton: {
    marginTop: 16,
    paddingVertical: 12,
    backgroundColor: '#6B73FF',
    borderRadius: 8,
    alignItems: 'center',
  },
  specialtyCloseButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default RegistrationModal;
