import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  Platform,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';

/**
 * AddMarketProductModal 컴포넌트
 *
 * 무당 선생님이 마켓에 상품을 추가하는 모달 컴포넌트입니다.
 * @param {boolean} visible - 모달 표시 여부
 * @param {Function} onClose - 모달 닫기 함수
 * @param {Function} onAddProduct - 상품 추가 함수
 */
const AddMarketProductModal = ({ visible, onClose, onAddProduct, categories = [], onAddCategory }) => {
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    description: '',
    image: null,
    category: '',
  });
  
  const [newCategoryName, setNewCategoryName] = useState('');
  const [showNewCategoryInput, setShowNewCategoryInput] = useState(false);

  // 가격 포맷팅 함수
  const formatPrice = (text) => {
    const numericValue = text.replace(/[^0-9]/g, '');
    return numericValue.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  };

  // 가격 입력 핸들러
  const handlePriceChange = (text) => {
    const formattedPrice = formatPrice(text);
    setFormData(prev => ({ ...prev, price: formattedPrice }));
  };

  // 새 카테고리 추가 핸들러
  const handleAddNewCategory = () => {
    if (newCategoryName.trim()) {
      onAddCategory(newCategoryName.trim());
      setFormData(prev => ({ ...prev, category: newCategoryName.trim() }));
      setNewCategoryName('');
      setShowNewCategoryInput(false);
    }
  };

  // 이미지 선택 핸들러
  const handleImagePicker = () => {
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

      setFormData(prev => ({
        ...prev,
        image: response.assets[0].uri
      }));
    });
  };

  // 상품 추가 핸들러
  const handleAddProduct = () => {
    // 필수 필드 검증
    if (!formData.name.trim()) {
      Alert.alert('오류', '상품명을 입력해주세요.');
      return;
    }
    if (!formData.price.trim()) {
      Alert.alert('오류', '가격을 입력해주세요.');
      return;
    }
    if (!formData.description.trim()) {
      Alert.alert('오류', '상품 설명을 입력해주세요.');
      return;
    }
    if (!formData.image) {
      Alert.alert('오류', '상품 이미지를 선택해주세요.');
      return;
    }
    if (!formData.category.trim()) {
      Alert.alert('오류', '카테고리를 선택해주세요.');
      return;
    }

    // 가격 숫자 검증 (콤마 제거 후)
    const numericPrice = formData.price.replace(/,/g, '');
    const price = parseInt(numericPrice);
    if (isNaN(price) || price <= 0) {
      Alert.alert('오류', '올바른 가격을 입력해주세요.');
      return;
    }

    // 상품 데이터 생성
    const newProduct = {
      id: Date.now(), // 임시 ID
      name: formData.name.trim(),
      price: price,
      description: formData.description.trim(),
      image: formData.image,
      category: formData.category.trim(),
    };

    // 상품 추가
    onAddProduct(newProduct);

    // 폼 초기화
    setFormData({
      name: '',
      price: '',
      description: '',
      image: null,
      category: '',
    });

    // 모달 닫기
    onClose();
  };

  // 모달 닫기 핸들러
  const handleClose = () => {
    // 폼 초기화
    setFormData({
      name: '',
      price: '',
      description: '',
      image: null,
      category: '',
    });
    setNewCategoryName('');
    setShowNewCategoryInput(false);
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
          <Text style={styles.title}>상품 추가</Text>
          <TouchableOpacity onPress={handleAddProduct} style={styles.addButton}>
            <Text style={styles.addButtonText}>추가</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* 상품 이미지 */}
          <View style={styles.section}>
            <Text style={styles.label}>상품 이미지 *</Text>
            <TouchableOpacity style={styles.imageContainer} onPress={handleImagePicker}>
              {formData.image ? (
                <Image source={{ uri: formData.image }} style={styles.productImage} />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Text style={styles.imagePlaceholderText}>📷</Text>
                  <Text style={styles.imagePlaceholderLabel}>이미지 선택</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* 상품명 */}
          <View style={styles.section}>
            <Text style={styles.label}>상품명 *</Text>
            <TextInput
              style={styles.input}
              value={formData.name}
              onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
              placeholder="상품명을 입력하세요"
              placeholderTextColor="#999"
            />
          </View>

          {/* 가격 */}
          <View style={styles.section}>
            <Text style={styles.label}>가격 *</Text>
            <View style={styles.priceContainer}>
              <TextInput
                style={styles.priceInput}
                value={formData.price}
                onChangeText={handlePriceChange}
                placeholder="0"
                placeholderTextColor="#999"
                keyboardType="numeric"
              />
              <Text style={styles.currencyText}>원</Text>
            </View>
          </View>

          {/* 카테고리 */}
          <View style={styles.section}>
            <Text style={styles.label}>카테고리 *</Text>
            <View style={styles.categoryContainer}>
              {categories.map((category, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.categoryButton,
                    formData.category === category && styles.selectedCategoryButton
                  ]}
                  onPress={() => setFormData(prev => ({ ...prev, category }))}
                >
                  <Text style={[
                    styles.categoryButtonText,
                    formData.category === category && styles.selectedCategoryButtonText
                  ]}>
                    {category}
                  </Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                style={styles.addCategoryButton}
                onPress={() => setShowNewCategoryInput(true)}
              >
                <Text style={styles.addCategoryButtonText}>+ 새 카테고리</Text>
              </TouchableOpacity>
            </View>
            
            {showNewCategoryInput && (
              <View style={styles.newCategoryContainer}>
                <TextInput
                  style={styles.newCategoryInput}
                  value={newCategoryName}
                  onChangeText={setNewCategoryName}
                  placeholder="새 카테고리명을 입력하세요"
                  placeholderTextColor="#999"
                />
                <TouchableOpacity
                  style={styles.confirmCategoryButton}
                  onPress={handleAddNewCategory}
                >
                  <Text style={styles.confirmCategoryButtonText}>추가</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* 상품 설명 */}
          <View style={styles.section}>
            <Text style={styles.label}>상품 설명 *</Text>
            <TextInput
              style={styles.descriptionInput}
              value={formData.description}
              onChangeText={(text) => setFormData(prev => ({ ...prev, description: text }))}
              placeholder="상품에 대해 설명해주세요"
              placeholderTextColor="#999"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        </ScrollView>
      </View>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E8EBED',
  },
  cancelButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#6B73FF',
    fontWeight: '500',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3561',
  },
  addButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  addButtonText: {
    fontSize: 16,
    color: '#6B73FF',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginTop: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3561',
    marginBottom: 8,
  },
  imageContainer: {
    alignItems: 'center',
  },
  productImage: {
    width: 120,
    height: 120,
    borderRadius: 12,
    backgroundColor: '#F8F9FA',
  },
  imagePlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 12,
    backgroundColor: '#F8F9FA',
    borderWidth: 2,
    borderColor: '#E8EBED',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePlaceholderText: {
    fontSize: 32,
    marginBottom: 8,
  },
  imagePlaceholderLabel: {
    fontSize: 14,
    color: '#95A5A6',
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: '#E8EBED',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#2D3561',
    backgroundColor: '#F8F9FA',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8EBED',
    borderRadius: 8,
    backgroundColor: '#F8F9FA',
  },
  priceInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#2D3561',
  },
  currencyText: {
    fontSize: 16,
    color: '#2D3561',
    paddingRight: 16,
    fontWeight: '500',
  },
  descriptionInput: {
    borderWidth: 1,
    borderColor: '#E8EBED',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#2D3561',
    backgroundColor: '#F8F9FA',
    minHeight: 100,
  },
  // 카테고리 스타일
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E8EBED',
    backgroundColor: '#F8F9FA',
  },
  selectedCategoryButton: {
    backgroundColor: '#6B73FF',
    borderColor: '#6B73FF',
  },
  categoryButtonText: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '500',
  },
  selectedCategoryButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  addCategoryButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#6B73FF',
    borderStyle: 'dashed',
    backgroundColor: '#FFFFFF',
  },
  addCategoryButtonText: {
    fontSize: 14,
    color: '#6B73FF',
    fontWeight: '500',
  },
  newCategoryContainer: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 8,
  },
  newCategoryInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E8EBED',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: '#2D3561',
    backgroundColor: '#F8F9FA',
  },
  confirmCategoryButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#6B73FF',
  },
  confirmCategoryButtonText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600',
  },
});

export default AddMarketProductModal;
