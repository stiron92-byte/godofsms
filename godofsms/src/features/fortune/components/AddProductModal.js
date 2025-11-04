import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
} from 'react-native';
import { useImagePicker } from '../../../hooks/useImagePicker';

/**
 * AddProductModal 컴포넌트
 * 
 * 상품 추가를 위한 모달입니다.
 * master 권한 사용자만 사용할 수 있습니다.
 */
const AddProductModal = ({ visible, onClose, onAddProduct }) => {
  const [productName, setProductName] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [productDescription, setProductDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('today');
  const [productImage, setProductImage] = useState(null);

  const { pickImage } = useImagePicker();

  const categories = [
    { key: 'today', label: '복을 부르는 상품', emoji: '🌟' },
    { key: 'accessories', label: '액세사리', emoji: '💎' },
    { key: 'art', label: '그림', emoji: '🎨' },
  ];

  const handleImagePicker = async () => {
    try {
      const result = await pickImage();
      if (result && result.assets && result.assets[0]) {
        setProductImage(result.assets[0].uri);
      }
    } catch (error) {
      console.log('이미지 선택 오류:', error);
      Alert.alert('오류', '이미지를 선택할 수 없습니다.');
    }
  };

  const handleAddProduct = () => {
    if (!productName.trim()) {
      Alert.alert('알림', '상품명을 입력해주세요.');
      return;
    }
    if (!productPrice.trim()) {
      Alert.alert('알림', '가격을 입력해주세요.');
      return;
    }
    if (!productDescription.trim()) {
      Alert.alert('알림', '상품 설명을 입력해주세요.');
      return;
    }

    const price = parseInt(productPrice);
    if (isNaN(price) || price <= 0) {
      Alert.alert('알림', '올바른 가격을 입력해주세요.');
      return;
    }

    const newProduct = {
      id: Date.now(), // 임시 ID
      name: productName.trim(),
      price: price,
      description: productDescription.trim(),
      image: productImage || 'https://via.placeholder.com/200x200/CCCCCC/FFFFFF?text=상품',
      category: selectedCategory,
    };

    onAddProduct(newProduct);
    
    // 폼 초기화
    setProductName('');
    setProductPrice('');
    setProductDescription('');
    setSelectedCategory('today');
    setProductImage(null);
    
    Alert.alert('완료', '상품이 추가되었습니다.');
    onClose();
  };

  const handleClose = () => {
    // 폼 초기화
    setProductName('');
    setProductPrice('');
    setProductDescription('');
    setSelectedCategory('today');
    setProductImage(null);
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
          <View style={styles.imageSection}>
            <Text style={styles.label}>상품 이미지</Text>
            <TouchableOpacity style={styles.imageContainer} onPress={handleImagePicker}>
              {productImage ? (
                <Image source={{ uri: productImage }} style={styles.productImage} />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Text style={styles.imagePlaceholderText}>+ 이미지 선택</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* 상품명 */}
          <View style={styles.inputSection}>
            <Text style={styles.label}>상품명 *</Text>
            <TextInput
              style={styles.textInput}
              value={productName}
              onChangeText={setProductName}
              placeholder="상품명을 입력하세요"
              maxLength={50}
            />
          </View>

          {/* 가격 */}
          <View style={styles.inputSection}>
            <Text style={styles.label}>가격 *</Text>
            <TextInput
              style={styles.textInput}
              value={productPrice}
              onChangeText={setProductPrice}
              placeholder="가격을 입력하세요 (숫자만)"
              keyboardType="numeric"
              maxLength={10}
            />
          </View>

          {/* 카테고리 */}
          <View style={styles.inputSection}>
            <Text style={styles.label}>카테고리 *</Text>
            <View style={styles.categoryContainer}>
              {categories.map((category) => (
                <TouchableOpacity
                  key={category.key}
                  style={[
                    styles.categoryButton,
                    selectedCategory === category.key && styles.categoryButtonSelected
                  ]}
                  onPress={() => setSelectedCategory(category.key)}
                >
                  <Text style={styles.categoryEmoji}>{category.emoji}</Text>
                  <Text style={[
                    styles.categoryText,
                    selectedCategory === category.key && styles.categoryTextSelected
                  ]}>
                    {category.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* 상품 설명 */}
          <View style={styles.inputSection}>
            <Text style={styles.label}>상품 설명 *</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              value={productDescription}
              onChangeText={setProductDescription}
              placeholder="상품에 대한 설명을 입력하세요"
              multiline
              numberOfLines={4}
              maxLength={200}
            />
            <Text style={styles.characterCount}>
              {productDescription.length}/200
            </Text>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E8EBED',
  },
  cancelButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#7F8C8D',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3561',
  },
  addButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3561',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  imageSection: {
    marginBottom: 24,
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
    fontSize: 14,
    color: '#7F8C8D',
    textAlign: 'center',
  },
  inputSection: {
    marginBottom: 20,
  },
  textInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8EBED',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: '#2D3561',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  characterCount: {
    fontSize: 12,
    color: '#7F8C8D',
    textAlign: 'right',
    marginTop: 4,
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E8EBED',
  },
  categoryButtonSelected: {
    backgroundColor: '#2D3561',
    borderColor: '#2D3561',
  },
  categoryEmoji: {
    fontSize: 16,
    marginRight: 6,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#7F8C8D',
  },
  categoryTextSelected: {
    color: '#FFFFFF',
  },
});

export default AddProductModal;
