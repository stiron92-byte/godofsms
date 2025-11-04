import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
} from 'react-native';

/**
 * ProductCarousel 컴포넌트
 * 
 * 복을 부르는 상품을 가로 스크롤로 보여주는 캐로셀 컴포넌트입니다.
 * 
 * @param {Array} products - 상품 데이터 배열
 * @param {Function} onProductPress - 상품 클릭 핸들러
 */
const ProductCarousel = ({ products, onProductPress }) => {
  // 가격 포맷팅 함수
  const formatPrice = (price) => {
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  };

  return (
    <View style={styles.productSection}>
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={products}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.productCard}
            onPress={() => onProductPress && onProductPress(item)}
            activeOpacity={0.8}
          >
            {/* 이미지 영역 */}
            <Image
              source={item.image_url ? { uri: item.image_url } : require('../../../assets/mainhoogi.png')}
              style={styles.productImage}
            />
            
            {/* 상품 정보 */}
            <View style={styles.productInfo}>
              <Text style={styles.productName} numberOfLines={2}>
                {item.name}
              </Text>
              <Text style={styles.productPrice}>
                {formatPrice(item.price)}원
              </Text>
            </View>
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.productList}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  productSection: {
    marginTop: 16,
    marginBottom: 24,
  },
  productSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2D3561',
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  productList: {
    paddingHorizontal: 16,
  },
  productCard: {
    width: 150,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  productImage: {
    width: '100%',
    height: 150,
    backgroundColor: '#F5F7FA',
  },
  productInfo: {
    padding: 12,
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3561',
    marginBottom: 8,
    lineHeight: 20,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#C1403D',
  },
});

export default ProductCarousel;

