import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';

/**
 * ProductDetailModal 컴포넌트
 *
 * 상품 상세 정보를 표시하고 구매할 수 있는 모달 컴포넌트입니다.
 * @param {boolean} visible - 모달 표시 여부
 * @param {Object} product - 상품 정보 객체
 * @param {Function} onClose - 모달 닫기 함수
 * @param {Function} onPurchase - 구매 버튼 클릭 핸들러
 */
const ProductDetailModal = ({ visible, product, onClose, onPurchase }) => {
  if (!product) return null;

  // 구매 핸들러
  const handlePurchase = () => {
    Alert.alert(
      '구매 확인',
      `${product.name}을(를) ${product.price.toLocaleString()}원에 구매하시겠습니까?`,
      [
        {
          text: '취소',
          style: 'cancel',
        },
        {
          text: '구매하기',
          onPress: () => {
            onPurchase(product);
            onClose();
          },
        },
      ]
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* 헤더 */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* 상품 이미지 */}
          <View style={styles.imageContainer}>
            <Image source={ product.image } style={styles.productImage} />
          </View>

          {/* 상품 정보 */}
          <View style={styles.infoContainer}>
            <Text style={styles.productName}>{product.name}</Text>
            <Text style={styles.productPrice}>{product.price.toLocaleString()}원</Text>
            <Text style={styles.productDescription}>{product.description}</Text>
          </View>

          {/* 상품 특징 */}
          <View style={styles.featuresContainer}>
            <Text style={styles.featuresTitle}>상품 특징</Text>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>✨</Text>
              <Text style={styles.featureText}>전통 방식으로 제작</Text>
            </View>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>🔮</Text>
              <Text style={styles.featureText}>개인 맞춤 제작 가능</Text>
            </View>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>📦</Text>
              <Text style={styles.featureText}>안전한 포장 배송</Text>
            </View>
          </View>

          {/* 구매 안내 */}
          <View style={styles.purchaseInfoContainer}>
            <Text style={styles.purchaseInfoTitle}>구매 안내</Text>
            <Text style={styles.purchaseInfoText}>
              • 구매 후 1-2일 내 제작 및 배송됩니다.{'\n'}
              • 개인 맞춤 상품의 경우 제작 기간이 더 소요될 수 있습니다.{'\n'}
              • 문의사항이 있으시면 선생님께 직접 연락해주세요.
            </Text>
          </View>
        </ScrollView>

        {/* 구매 버튼 */}
        <View style={styles.purchaseButtonContainer}>
          <TouchableOpacity style={styles.purchaseButton} onPress={handlePurchase}>
            <Text style={styles.purchaseButtonText}>
              {product.price.toLocaleString()}원 구매하기
            </Text>
          </TouchableOpacity>
        </View>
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
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E8EBED',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F8F9FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    fontSize: 18,
    color: '#95A5A6',
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  imageContainer: {
    alignItems: 'center',
    paddingVertical: 24,
    backgroundColor: '#F8F9FA',
  },
  productImage: {
    width: 200,
    height: 200,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
  },
  infoContainer: {
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  productName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2D3561',
    marginBottom: 8,
  },
  productPrice: {
    fontSize: 20,
    fontWeight: '600',
    color: '#6B73FF',
    marginBottom: 16,
  },
  productDescription: {
    fontSize: 16,
    color: '#666666',
    lineHeight: 24,
  },
  featuresContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#F8F9FA',
  },
  featuresTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3561',
    marginBottom: 16,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  featureText: {
    fontSize: 16,
    color: '#666666',
    flex: 1,
  },
  purchaseInfoContainer: {
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  purchaseInfoTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3561',
    marginBottom: 12,
  },
  purchaseInfoText: {
    fontSize: 14,
    color: '#95A5A6',
    lineHeight: 20,
  },
  purchaseButtonContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#E8EBED',
    backgroundColor: '#FFFFFF',
  },
  purchaseButton: {
    backgroundColor: '#6B73FF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  purchaseButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ProductDetailModal;
