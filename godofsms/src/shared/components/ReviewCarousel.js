import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ScrollView,
} from 'react-native';

/**
 * ReviewCarousel 컴포넌트
 * 
 * 사용자 후기를 카테고리별로 보여주는 캐로셀 컴포넌트입니다.
 * 카테고리 선택 버튼과 후기 목록을 포함합니다.
 * 
 * @param {Array} reviews - 후기 데이터 배열 (API에서 직접 가져온 데이터)
 * @param {Array} categories - 카테고리 목록 (현재는 사용되지 않음)
 */
const ReviewCarousel = ({ reviews, categories }) => { // reviewsByCategory를 reviews로 변경
  const [selectedCategory, setSelectedCategory] = useState(categories[0]?.key); // Optional chaining added

  const currentReviews = reviews; // API에서 받은 reviews 배열을 직접 사용

  return (
    <View style={styles.reviewSection}>
      <Text style={styles.reviewSectionTitle}>최신후기</Text>
      
      {/* 카테고리 선택 버튼 - categories가 있을 때만 표시 */}
      {categories && categories.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryContainer}
          contentContainerStyle={styles.categoryContent}
        >
          {categories.map((category) => (
            <TouchableOpacity
              key={category.key}
              style={[
                styles.categoryButton,
                selectedCategory === category.key && styles.categoryButtonActive,
              ]}
              onPress={() => setSelectedCategory(category.key)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.categoryButtonText,
                  selectedCategory === category.key && styles.categoryButtonTextActive,
                ]}
              >
                {category.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* 후기 캐로셀 */}
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={currentReviews}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.reviewCard}>
            {/* 선생님 정보 */}
            <View style={styles.teacherInfoSection}>
              <Image
                source={ item.teacher_image ? { uri: item.teacher_image } : require('../../../assets/mainhoogi.png') }
                style={styles.teacherImage}
              />
              <View style={styles.teacherDetails}>
                <Text style={styles.teacherName}>{item.teacher_name} 선생님</Text>
                <View style={styles.ratingContainer}>
                  {[...Array(5)].map((_, index) => (
                    <Text key={index} style={styles.star}>
                      {index < item.rating ? '⭐' : '☆'}
                    </Text>
                  ))}
                </View>
              </View>
            </View>

            {/* 후기 내용 */}
            <Text style={styles.reviewText} numberOfLines={4}>
              {item.comment}
            </Text>

            {/* 작성자 정보 */}
            <View style={styles.reviewerInfo}>
              <Text style={styles.reviewerName}>{item.user_name}</Text>
              <Text style={styles.reviewDate}>{new Date(item.created_at).toLocaleDateString('ko-KR')}</Text>
            </View>
          </View>
        )}
        contentContainerStyle={styles.reviewList}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>아직 후기가 없습니다</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  reviewSection: {
    marginTop: 16,
    marginBottom: 24,
  },
  reviewSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2D3561',
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  // 카테고리 선택 버튼
  categoryContainer: {
    marginBottom: 16,
  },
  categoryContent: {
    paddingHorizontal: 16,
  },
  categoryButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#F5F7FA',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E8EBED',
  },
  categoryButtonActive: {
    backgroundColor: '#2D3561',
    borderColor: '#2D3561',
  },
  categoryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#7F8C8D',
  },
  categoryButtonTextActive: {
    color: '#FFFFFF',
  },
  // 후기 카드
  reviewList: {
    paddingHorizontal: 16,
  },
  reviewCard: {
    width: 300,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  // 선생님 정보
  teacherInfoSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F7FA',
  },
  teacherImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#F5F7FA',
    marginRight: 12,
  },
  teacherDetails: {
    flex: 1,
  },
  teacherName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2D3561',
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
  },
  star: {
    fontSize: 14,
    marginRight: 2,
  },
  // 커플 이미지 (궁합소개팅용)
  coupleImageSection: {
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F7FA',
  },
  coupleImage: {
    width: '100%',
    height: 160,
    borderRadius: 12,
    backgroundColor: '#F5F7FA',
    marginBottom: 8,
  },
  reviewText: {
    fontSize: 14,
    color: '#2D3561',
    lineHeight: 20,
    marginBottom: 12,
  },
  reviewerInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F5F7FA',
  },
  reviewerName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2D3561',
  },
  reviewDate: {
    fontSize: 12,
    color: '#7F8C8D',
  },
  // 빈 상태
  emptyContainer: {
    width: 280,
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F7FA',
    borderRadius: 12,
  },
  emptyText: {
    fontSize: 14,
    color: '#7F8C8D',
  },
});

export default ReviewCarousel;

