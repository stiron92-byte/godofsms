import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Alert,
  Platform,
} from 'react-native';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import AddMarketProductModal from './AddMarketProductModal';
import ProductDetailModal from './ProductDetailModal';

/**
 * TeacherDetailModal 컴포넌트
 *
 * 선생님 상세 정보를 표시하는 모달 컴포넌트입니다.
 * @param {boolean} visible - 모달 표시 여부
 * @param {Object} teacher - 선생님 정보 객체
 * @param {Function} onClose - 모달 닫기 함수
 * @param {string} userRole - 현재 사용자의 권한 ('customer' | 'shaman')
 * @param {Function} onConsultationRequest - 상담 신청 버튼 클릭 핸들러
 */
const TeacherDetailModal = ({ visible, teacher, onClose, userRole = 'customer', onConsultationRequest }) => {
  if (!teacher) return null;

  // 수정 권한 확인 (선생님 본인만 수정 가능)
  const canEdit = userRole === 'shaman';
  
  // 탭 상태 관리
  const [activeTab, setActiveTab] = useState('intro');
  
  // 마켓 상품 데이터 (상태로 관리) - 빈 배열로 시작
  const [marketProducts, setMarketProducts] = useState([]);
  
  // 카테고리 데이터 (상태로 관리)
  const [categories, setCategories] = useState([]);
  
  // 상품 추가 모달 상태
  const [addProductModalVisible, setAddProductModalVisible] = useState(false);
  
  // 상품 상세 모달 상태
  const [productDetailModalVisible, setProductDetailModalVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // 수정 모드 상태
  const [isEditMode, setIsEditMode] = useState(false);
  
  // 수정 가능한 데이터 상태
  const [editedName, setEditedName] = useState(teacher.name);
  const [editedLocation, setEditedLocation] = useState(teacher.location);
  const [editedSpecialty, setEditedSpecialty] = useState(
    Array.isArray(teacher?.specialties) && teacher.specialties.length > 0
      ? teacher.specialties.join(', ')
      : (teacher?.specialty || '타로, 사주')
  );
  const [editedIntroduction, setEditedIntroduction] = useState(
    teacher.introduction || '자기소개를 입력해주세요.'
  );
  const [editedIntroImages, setEditedIntroImages] = useState(teacher.introImages || []);
  const [profileImage, setProfileImage] = useState(
    teacher?.profile_image ? { uri: teacher.profile_image } : (teacher?.image || require('../../../../assets/mainhoogi.png'))
  );

  // teacher가 변경되면 상태 업데이트
  useEffect(() => {
    if (teacher) {
      setEditedName(teacher.name);
      setEditedLocation(teacher.location);
      setEditedSpecialty(
        Array.isArray(teacher?.specialties) && teacher.specialties.length > 0
          ? teacher.specialties.join(', ')
          : (teacher?.specialty || '타로, 사주')
      );
      setEditedIntroduction(teacher.introduction || '자기소개를 입력해주세요.');
      setEditedIntroImages(teacher.introImages || []);
      setProfileImage(teacher?.profile_image ? { uri: teacher.profile_image } : (teacher?.image || require('../../../../assets/mainhoogi.png')));
      setIsEditMode(false);
    }
  }, [teacher]);

  // 이미지 선택 옵션
  const imagePickerOptions = {
    mediaType: 'photo',
    quality: 0.8,
    maxWidth: 1024,
    maxHeight: 1024,
  };

  // 프로필 이미지 변경 핸들러
  const handleChangeProfileImage = () => {
    Alert.alert(
      '프로필 이미지 변경',
      '이미지를 선택하세요',
      [
        {
          text: '카메라',
          onPress: () => {
            launchCamera(imagePickerOptions, (response) => {
              if (response.didCancel) {
                console.log('사용자가 카메라를 취소했습니다');
              } else if (response.errorCode) {
                console.log('카메라 오류:', response.errorMessage);
                Alert.alert('오류', '카메라를 실행할 수 없습니다.');
              } else if (response.assets && response.assets[0]) {
                const uri = response.assets[0].uri;
                setProfileImage(uri);
                console.log('프로필 이미지 변경:', uri);
              }
            });
          },
        },
        {
          text: '갤러리',
          onPress: () => {
            launchImageLibrary(imagePickerOptions, (response) => {
              if (response.didCancel) {
                console.log('사용자가 이미지 선택을 취소했습니다');
              } else if (response.errorCode) {
                console.log('이미지 선택 오류:', response.errorMessage);
                Alert.alert('오류', '이미지를 선택할 수 없습니다.');
              } else if (response.assets && response.assets[0]) {
                const uri = response.assets[0].uri;
                setProfileImage(uri);
                console.log('프로필 이미지 변경:', uri);
              }
            });
          },
        },
        { text: '취소', style: 'cancel' },
      ]
    );
  };

  // 소개 이미지 추가 핸들러
  const handleAddIntroImage = () => {
    Alert.alert(
      '이미지 추가',
      '이미지를 선택하세요',
      [
        {
          text: '카메라',
          onPress: () => {
            launchCamera(imagePickerOptions, (response) => {
              if (response.didCancel) {
                console.log('사용자가 카메라를 취소했습니다');
              } else if (response.errorCode) {
                console.log('카메라 오류:', response.errorMessage);
                Alert.alert('오류', '카메라를 실행할 수 없습니다.');
              } else if (response.assets && response.assets[0]) {
                const uri = response.assets[0].uri;
                setEditedIntroImages([...editedIntroImages, uri]);
                console.log('소개 이미지 추가:', uri);
              }
            });
          },
        },
        {
          text: '갤러리',
          onPress: () => {
            launchImageLibrary(imagePickerOptions, (response) => {
              if (response.didCancel) {
                console.log('사용자가 이미지 선택을 취소했습니다');
              } else if (response.errorCode) {
                console.log('이미지 선택 오류:', response.errorMessage);
                Alert.alert('오류', '이미지를 선택할 수 없습니다.');
              } else if (response.assets && response.assets[0]) {
                const uri = response.assets[0].uri;
                setEditedIntroImages([...editedIntroImages, uri]);
                console.log('소개 이미지 추가:', uri);
              }
            });
          },
        },
        { text: '취소', style: 'cancel' },
      ]
    );
  };

  // 소개 이미지 삭제 핸들러
  const handleRemoveIntroImage = (index) => {
    Alert.alert(
      '이미지 삭제',
      '이 이미지를 삭제하시겠습니까?',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '삭제',
          style: 'destructive',
          onPress: () => {
            const newImages = editedIntroImages.filter((_, i) => i !== index);
            setEditedIntroImages(newImages);
          },
        },
      ]
    );
  };

  // 프로필 수정 토글
  const handleEditProfile = () => {
    if (isEditMode) {
      // 수정 완료 - 저장
      Alert.alert(
        '수정 완료',
        '변경 사항을 저장하시겠습니까?',
        [
          { text: '취소', style: 'cancel' },
          {
            text: '저장',
            onPress: () => {
              // TODO: API 호출하여 서버에 저장
              console.log('저장된 데이터:', {
                name: editedName,
                location: editedLocation,
                specialty: editedSpecialty,
                introduction: editedIntroduction,
                introImages: editedIntroImages,
                profileImage,
              });
              Alert.alert('알림', '변경 사항이 저장되었습니다.');
              setIsEditMode(false);
            },
          },
        ]
      );
    } else {
      // 수정 모드 시작
      setIsEditMode(true);
    }
  };

  // 상품 추가 핸들러
  const handleAddProduct = (newProduct) => {
    setMarketProducts(prev => [...prev, newProduct]);
  };

  // 카테고리 추가 핸들러
  const handleAddCategory = (categoryName) => {
    if (!categories.includes(categoryName)) {
      setCategories(prev => [...prev, categoryName]);
    }
  };

  // 상품 클릭 핸들러
  const handleProductPress = (product) => {
    setSelectedProduct(product);
    setProductDetailModalVisible(true);
  };

  // 상품 구매 핸들러
  const handleProductPurchase = (product) => {
    Alert.alert('구매 완료', `${product.name} 구매가 완료되었습니다!`);
  };

  // 카테고리별 상품 필터링
  const getProductsByCategory = (category) => {
    return marketProducts.filter(product => product.category === category);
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
          {/* 닫기 버튼 */}
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>

          {/* 프로필 사진 영역 - 모달 상단 20% */}
          <View style={styles.photoSection}>
            <Image 
              source={ profileImage } 
              style={styles.photo}
              resizeMode="cover"
            />
            {Number(teacher?.discount) > 0 && (
              <View style={styles.discountBadge}>
                <Text style={styles.discountBadgeText}>{Number(teacher.discount)}%</Text>
              </View>
            )}
            
            {/* 이미지 변경 버튼 (권한이 있을 때만) */}
            {canEdit && (
              <TouchableOpacity 
                style={styles.changeImageButton}
                onPress={handleChangeProfileImage}
                activeOpacity={0.8}
              >
                <Text style={styles.changeImageButtonText}>📷 이미지 변경</Text>
              </TouchableOpacity>
            )}
          </View>

          <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>

            {/* 기본 정보 */}
            <View style={styles.infoSection}>
              <View style={styles.nameContainer}>
                {isEditMode ? (
                  <TextInput
                    style={styles.nameInput}
                    value={editedName}
                    onChangeText={setEditedName}
                    placeholder="이름을 입력하세요"
                  />
                ) : (
                  <Text style={styles.name}>{editedName}</Text>
                )}
                
                {/* 프로필 수정/완료 버튼 (권한이 있을 때만) */}
                {canEdit && (
                  <TouchableOpacity 
                    style={[styles.editButton, isEditMode && styles.editButtonActive]}
                    onPress={handleEditProfile}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.editButtonText}>
                      {isEditMode ? '✓ 수정완료' : '✏️ 수정'}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
              
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>📍 지역</Text>
                {isEditMode ? (
                  <TextInput
                    style={styles.infoInput}
                    value={editedLocation}
                    onChangeText={setEditedLocation}
                    placeholder="지역을 입력하세요"
                  />
                ) : (
                  <Text style={styles.infoValue}>{editedLocation}</Text>
                )}
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>🔮 전문 분야</Text>
                {isEditMode ? (
                  <TextInput
                    style={styles.infoInput}
                    value={editedSpecialty}
                    onChangeText={setEditedSpecialty}
                    placeholder="전문 분야를 입력하세요"
                  />
                ) : (
                  <Text style={styles.infoValue}>{editedSpecialty}</Text>
                )}
              </View>
            </View>

            {/* 탭 네비게이션 */}
            <View style={styles.tabScrollView}>
              <View style={styles.tabContainer}>
                <TouchableOpacity
                  style={styles.tab}
                  onPress={() => setActiveTab('intro')}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.tabText,
                      activeTab === 'intro' && styles.selectedTabText,
                    ]}
                  >
                    자기소개
                  </Text>
                  {activeTab === 'intro' && (
                    <View style={styles.tabUnderline} />
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.tab}
                  onPress={() => setActiveTab('market')}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.tabText,
                      activeTab === 'market' && styles.selectedTabText,
                    ]}
                  >
                    마켓
                  </Text>
                  {activeTab === 'market' && (
                    <View style={styles.tabUnderline} />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* 탭 컨텐츠 */}
            {activeTab === 'intro' ? (
              <View style={styles.section}>
                {isEditMode ? (
                  <TextInput
                    style={styles.introductionInput}
                    value={editedIntroduction}
                    onChangeText={setEditedIntroduction}
                    placeholder="자기소개를 입력하세요"
                    multiline
                    numberOfLines={10}
                    textAlignVertical="top"
                  />
                ) : (
                  <Text style={styles.sectionContent}>
                    {editedIntroduction}
                  </Text>
                )}
                
                {/* 소개 이미지들 */}
                {editedIntroImages.length > 0 && (
                  <View style={styles.introImagesContainer}>
                    {editedIntroImages.map((imageUri, index) => (
                      <View key={index} style={styles.introImageWrapper}>
                        <Image
                          source={{ uri: imageUri }}
                          style={styles.introImage}
                          resizeMode="cover"
                        />
                        {isEditMode && (
                          <TouchableOpacity
                            style={styles.deleteImageButton}
                            onPress={() => handleRemoveIntroImage(index)}
                          >
                            <Text style={styles.deleteImageButtonText}>✕</Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    ))}
                  </View>
                )}

                {/* 이미지 추가 버튼 (수정 모드일 때만) */}
                {isEditMode && (
                  <TouchableOpacity
                    style={styles.addImageButton}
                    onPress={handleAddIntroImage}
                  >
                    <Text style={styles.addImageButtonText}>📷 이미지 추가</Text>
                  </TouchableOpacity>
                )}

                {/* 소개 비디오 */}
                {teacher.introVideo && (
                  <View style={styles.videoContainer}>
                    <View style={styles.videoPlaceholder}>
                      <Text style={styles.videoIcon}>▶</Text>
                      <Text style={styles.videoText}>소개 영상</Text>
                    </View>
                    <Text style={styles.videoNote}>
                      * 동영상 재생 기능은 추후 구현 예정입니다
                    </Text>
                  </View>
                )}
              </View>
            ) : (
              <View style={styles.section}>
                {/* 상품 추가 버튼 (무당 선생님만) */}
                {canEdit && (
                  <TouchableOpacity 
                    style={styles.addProductButton}
                    onPress={() => setAddProductModalVisible(true)}
                  >
                    <Text style={styles.addProductButtonText}>+ 상품 추가</Text>
                  </TouchableOpacity>
                )}
                
                {/* 카테고리별 상품 표시 */}
                {categories.length > 0 ? (
                  <ScrollView showsVerticalScrollIndicator={false}>
                    {categories.map((category) => {
                      const categoryProducts = getProductsByCategory(category);
                      if (categoryProducts.length === 0) return null;
                      
                      return (
                        <View key={category} style={styles.categorySection}>
                          <Text style={styles.categoryTitle}>{category}</Text>
                          <View style={styles.productsGrid}>
                            {categoryProducts.map((product) => (
                              <TouchableOpacity 
                                key={product.id} 
                                style={styles.productCard}
                                onPress={() => handleProductPress(product)}
                              >
                                <Image 
                                  source={{ uri: product.image }} 
                                  style={styles.productImage}
                                  resizeMode="cover"
                                />
                                <Text style={styles.productName}>{product.name}</Text>
                                <Text style={styles.productPrice}>{product.price.toLocaleString()}원</Text>
                                <Text style={styles.productDescription}>{product.description}</Text>
                              </TouchableOpacity>
                            ))}
                          </View>
                        </View>
                      );
                    })}
                  </ScrollView>
                ) : (
                  <View style={styles.emptyState}>
                    <Text style={styles.emptyStateText}>아직 등록된 상품이 없습니다.</Text>
                    <Text style={styles.emptyStateSubtext}>상품을 추가해보세요!</Text>
                  </View>
                )}
              </View>
            )}

            {/* 가격 정보 */}
            <View style={styles.priceSection}>
              {Number(teacher?.discount) > 0 ? (
                <View>
                  <Text style={styles.originalPrice}>
                    {(typeof teacher?.price === 'number' ? teacher.price : (typeof teacher?.price_per_minute === 'number' ? teacher.price_per_minute : 0)).toLocaleString('ko-KR')}원
                  </Text>
                  <Text style={styles.discountPrice}>
                    {(() => {
                      const basePrice = typeof teacher?.price === 'number' ? teacher.price : (typeof teacher?.price_per_minute === 'number' ? teacher.price_per_minute : 0);
                      const discountPercent = Number(teacher?.discount) || 0;
                      const discounted = Math.round(basePrice * (1 - discountPercent / 100));
                      return discounted.toLocaleString('ko-KR');
                    })()}원
                  </Text>
                </View>
              ) : (
                <Text style={styles.price}>
                  {(typeof teacher?.price === 'number' ? teacher.price : (typeof teacher?.price_per_minute === 'number' ? teacher.price_per_minute : 0)).toLocaleString('ko-KR')}원
                </Text>
              )}
            </View>

            {/* 상담하기 버튼 */}
            <TouchableOpacity 
              style={styles.consultButton} 
              activeOpacity={0.8}
              onPress={onConsultationRequest}
            >
              <Text style={styles.consultButtonText}>상담 신청하기</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>

      {/* 상품 추가 모달 */}
      <AddMarketProductModal
        visible={addProductModalVisible}
        onClose={() => setAddProductModalVisible(false)}
        onAddProduct={handleAddProduct}
        categories={categories}
        onAddCategory={handleAddCategory}
      />

      {/* 상품 상세 모달 */}
      <ProductDetailModal
        visible={productDetailModalVisible}
        product={selectedProduct}
        onClose={() => setProductDetailModalVisible(false)}
        onPurchase={handleProductPurchase}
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
    height: '90%',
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
  scrollContent: {
    flex: 1,
  },
  photoSection: {
    width: '100%',
    height: '20%',
    position: 'relative',
    backgroundColor: '#F5F7FA',
  },
  photo: {
    width: '100%',
    height: '100%',
    backgroundColor: '#F5F7FA',
  },
  discountBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: '#FF6B6B',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  discountBadgeText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  changeImageButton: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  changeImageButtonText: {
    color: '#2D3561',
    fontSize: 14,
    fontWeight: '600',
  },
  infoSection: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F7FA',
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2D3561',
    flex: 1,
  },
  editButton: {
    backgroundColor: '#2D3561',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  editButtonActive: {
    backgroundColor: '#27AE60',
  },
  editButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  nameInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: '700',
    color: '#2D3561',
    borderWidth: 1,
    borderColor: '#2D3561',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: '#7F8C8D',
    width: 100,
  },
  infoValue: {
    fontSize: 14,
    color: '#2D3561',
    fontWeight: '500',
    flex: 1,
  },
  infoInput: {
    flex: 1,
    fontSize: 14,
    color: '#2D3561',
    fontWeight: '500',
    borderWidth: 1,
    borderColor: '#E8EBED',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#F5F7FA',
  },
  section: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F7FA',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3561',
    marginBottom: 12,
  },
  sectionContent: {
    fontSize: 15,
    color: '#4A5568',
    lineHeight: 24,
  },
  introductionInput: {
    fontSize: 15,
    color: '#4A5568',
    lineHeight: 24,
    borderWidth: 1,
    borderColor: '#E8EBED',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#F5F7FA',
    minHeight: 200,
  },
  introImagesContainer: {
    marginTop: 20,
    gap: 12,
  },
  introImageWrapper: {
    position: 'relative',
    marginBottom: 12,
  },
  introImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    backgroundColor: '#F5F7FA',
  },
  deleteImageButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 59, 48, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  deleteImageButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  addImageButton: {
    marginTop: 16,
    backgroundColor: '#2D3561',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#2D3561',
    borderStyle: 'dashed',
  },
  addImageButtonText: {
    color: '#2D3561',
    fontSize: 14,
    fontWeight: '600',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
  },
  videoContainer: {
    marginTop: 20,
  },
  videoPlaceholder: {
    width: '100%',
    height: 200,
    backgroundColor: '#F5F7FA',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E8EBED',
    borderStyle: 'dashed',
  },
  videoIcon: {
    fontSize: 48,
    color: '#2D3561',
    marginBottom: 8,
  },
  videoText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3561',
  },
  videoNote: {
    fontSize: 12,
    color: '#95A5A6',
    textAlign: 'center',
    marginTop: 8,
    fontStyle: 'italic',
  },
  priceSection: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    alignItems: 'center',
  },
  originalPrice: {
    fontSize: 16,
    color: '#95A5A6',
    textDecorationLine: 'line-through',
    textAlign: 'center',
    marginBottom: 4,
  },
  discountPrice: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2D3561',
    textAlign: 'center',
  },
  price: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2D3561',
  },
  consultButton: {
    marginHorizontal: 24,
    marginVertical: 16,
    marginBottom: 32,
    backgroundColor: '#2D3561',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  consultButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  // 탭 스타일 (TabBar와 동일)
  tabScrollView: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E8EBED',
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 0,
  },
  tab: {
    paddingVertical: 16,
    paddingHorizontal: 8,
    marginRight: 16,
    position: 'relative',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#95A5A6',
  },
  selectedTabText: {
    color: '#2D3561',
    fontWeight: '600',
  },
  tabUnderline: {
    position: 'absolute',
    bottom: 0,
    left: 8,
    right: 8,
    height: 3,
    backgroundColor: '#2D3561',
    borderRadius: 2,
  },
  // 상품 추가 버튼 스타일
  addProductButton: {
    backgroundColor: '#6B73FF',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginHorizontal: 24,
    marginBottom: 16,
    alignItems: 'center',
  },
  addProductButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  // 상품 그리드 스타일
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
  },
  productCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    alignItems: 'center',
  },
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginBottom: 8,
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3561',
    marginBottom: 4,
  },
  productPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#6B73FF',
    marginBottom: 6,
  },
  productDescription: {
    fontSize: 12,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 16,
  },
  // 카테고리 섹션 스타일
  categorySection: {
    marginBottom: 24,
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3561',
    marginBottom: 12,
    paddingHorizontal: 24,
  },
  // 빈 상태 스타일
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 24,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#95A5A6',
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#BDC3C7',
  },
});

export default TeacherDetailModal;

