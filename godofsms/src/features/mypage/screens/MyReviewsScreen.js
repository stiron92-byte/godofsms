import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { DancheongHeader } from '../../../shared';

/**
 * MyReviewsScreen 컴포넌트
 *
 * shaman이 받은 리뷰들을 확인할 수 있는 화면입니다.
 */
const MyReviewsScreen = () => {
  const navigation = useNavigation();

  // 현재 선택된 월 상태
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  // 리뷰 데이터 (실제로는 API에서 가져올 데이터)
  const [reviews] = useState([
    {
      id: '1',
      date: '2025-10-20',
      customerName: '김고객',
      customerImage: 'https://i.pravatar.cc/150?img=1',
      rating: 5,
      comment: '정말 정확한 사주를 봐주셔서 감사합니다. 앞으로도 자주 상담받고 싶어요!',
      service: '전화상담 (40분)',
      response: null, // shaman의 답글
    },
    {
      id: '2',
      date: '2025-10-18',
      customerName: '이고객',
      customerImage: 'https://i.pravatar.cc/150?img=2',
      rating: 4,
      comment: '친절하게 설명해주셔서 이해하기 쉬웠습니다. 추천해요!',
      service: '채팅상담 (60분)',
      response: '감사합니다! 더 좋은 상담을 위해 노력하겠습니다.',
    },
    {
      id: '3',
      date: '2025-10-15',
      customerName: '박고객',
      customerImage: 'https://i.pravatar.cc/150?img=3',
      rating: 5,
      comment: '궁합을 정말 자세히 봐주셔서 만족스러웠어요. 결혼을 앞두고 있어서 도움이 많이 되었습니다.',
      service: '방문상담 (60분)',
      response: null,
    },
    {
      id: '4',
      date: '2025-10-12',
      customerName: '최고객',
      customerImage: 'https://i.pravatar.cc/150?img=4',
      rating: 3,
      comment: '괜찮았지만 조금 더 자세한 설명이 있었으면 좋겠어요.',
      service: '전화상담 (20분)',
      response: '피드백 감사합니다. 다음에는 더 자세히 설명드리겠습니다.',
    },
    {
      id: '5',
      date: '2025-09-28',
      customerName: '정고객',
      customerImage: 'https://i.pravatar.cc/150?img=5',
      rating: 5,
      comment: '금전운에 대해 조언해주신 덕분에 투자 결정을 잘 할 수 있었어요!',
      service: '채팅상담 (40분)',
      response: '도움이 되었다니 다행입니다. 좋은 결과 있으시길 바랍니다.',
    },
    {
      id: '6',
      date: '2025-09-25',
      customerName: '한고객',
      customerImage: 'https://i.pravatar.cc/150?img=6',
      rating: 4,
      comment: '연애운 상담이 정말 도움이 되었어요. 추천합니다.',
      service: '전화상담 (60분)',
      response: null,
    },
  ]);

  // 월별 필터링된 데이터
  const filteredReviews = useMemo(() => {
    return reviews.filter(item => {
      const itemDate = new Date(item.date);
      const itemMonth = itemDate.getMonth() + 1;
      const itemYear = itemDate.getFullYear();
      return itemMonth === currentMonth && itemYear === currentYear;
    });
  }, [reviews, currentMonth, currentYear]);

  // 평균 평점 계산
  const averageRating = useMemo(() => {
    if (filteredReviews.length === 0) return 0;
    const totalRating = filteredReviews.reduce((sum, review) => sum + review.rating, 0);
    return (totalRating / filteredReviews.length).toFixed(1);
  }, [filteredReviews]);

  // 현재 날짜 기준으로 최대 월 제한
  const currentDate = new Date();
  const maxMonth = currentDate.getMonth() + 1; // 현재 월 (10월)
  const maxYear = currentDate.getFullYear(); // 현재 년도 (2025년)

  // 월 변경 핸들러
  const handlePreviousMonth = () => {
    if (currentMonth === 1) {
      setCurrentMonth(12);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    // 현재 월보다 미래로는 이동할 수 없음
    if (currentYear === maxYear && currentMonth >= maxMonth) {
      return; // 현재 월(10월)에서 더 이상 앞으로 갈 수 없음
    }
    
    if (currentMonth === 12) {
      setCurrentMonth(1);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  // 답글 작성 핸들러
  const handleReply = (reviewId) => {
    Alert.prompt(
      '답글 작성',
      '고객님께 답글을 작성해주세요.',
      [
        { text: '취소', style: 'cancel' },
        { 
          text: '작성', 
          onPress: (replyText) => {
            if (replyText && replyText.trim()) {
              // 실제로는 API 호출로 답글 저장
              Alert.alert('답글 작성 완료', '답글이 작성되었습니다.');
            }
          }
        }
      ],
      'plain-text'
    );
  };

  const handleSearch = () => {
    console.log('나의 리뷰 화면 검색');
  };

  const handleBack = () => {
    navigation.goBack();
  };

  // 별점 렌더링
  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Text key={index} style={styles.star}>
        {index < rating ? '⭐' : '☆'}
      </Text>
    ));
  };

  const renderReviewItem = (review) => (
    <View key={review.id} style={styles.reviewItem}>
      <View style={styles.reviewHeader}>
        <View style={styles.customerInfo}>
          <Image source={{ uri: review.customerImage }} style={styles.customerImage} />
          <View style={styles.customerDetails}>
            <Text style={styles.customerName}>{review.customerName}</Text>
            <Text style={styles.reviewDate}>{review.date}</Text>
          </View>
        </View>
        <View style={styles.ratingContainer}>
          {renderStars(review.rating)}
        </View>
      </View>
      
      <View style={styles.reviewContent}>
        <Text style={styles.serviceType}>{review.service}</Text>
        <Text style={styles.comment}>{review.comment}</Text>
        
        {/* 답글 섹션 */}
        {review.response ? (
          <View style={styles.responseContainer}>
            <Text style={styles.responseLabel}>답글:</Text>
            <Text style={styles.responseText}>{review.response}</Text>
          </View>
        ) : (
          <TouchableOpacity 
            style={styles.replyButton}
            onPress={() => handleReply(review.id)}
          >
            <Text style={styles.replyButtonText}>답글 작성</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <DancheongHeader onSearchPress={handleSearch} />
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* 헤더 섹션 */}
        <View style={styles.headerSection}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Text style={styles.backButtonText}>← 뒤로</Text>
          </TouchableOpacity>
        </View>

        {/* 월 선택 섹션 */}
        <View style={styles.monthSelector}>
          <TouchableOpacity style={styles.monthButton} onPress={handlePreviousMonth}>
            <Text style={styles.monthButtonText}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.monthText}>{currentYear}년 {currentMonth}월</Text>
          <TouchableOpacity 
            style={[
              styles.monthButton, 
              (currentYear === maxYear && currentMonth >= maxMonth) && styles.monthButtonDisabled
            ]} 
            onPress={handleNextMonth}
            disabled={currentYear === maxYear && currentMonth >= maxMonth}
          >
            <Text style={[
              styles.monthButtonText,
              (currentYear === maxYear && currentMonth >= maxMonth) && styles.monthButtonTextDisabled
            ]}>›</Text>
          </TouchableOpacity>
        </View>

        {/* 통계 섹션 */}
        <View style={styles.statsSection}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{filteredReviews.length}</Text>
            <Text style={styles.statLabel}>이번 달 리뷰 수</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{averageRating}</Text>
            <Text style={styles.statLabel}>평균 평점</Text>
          </View>
        </View>

        {/* 리뷰 리스트 */}
        <View style={styles.reviewsList}>
          {filteredReviews.length > 0 ? (
            filteredReviews.map(renderReviewItem)
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>이번 달 받은 리뷰가 없습니다</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  headerSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 20,
  },
  backButton: {
    marginRight: 16,
  },
  backButtonText: {
    fontSize: 16,
    color: '#2D3561',
    fontWeight: '500',
  },
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    marginBottom: 10,
  },
  monthButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F7FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
  },
  monthButtonText: {
    fontSize: 24,
    color: '#2D3561',
    fontWeight: '600',
  },
  monthButtonDisabled: {
    backgroundColor: '#E5E5E5',
  },
  monthButtonTextDisabled: {
    color: '#B0B0B0',
  },
  monthText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D3561',
  },
  statsSection: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D3561',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#8B9DC3',
  },
  reviewsList: {
    marginBottom: 20,
  },
  reviewItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  customerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  customerImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  customerDetails: {
    flex: 1,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3561',
    marginBottom: 2,
  },
  reviewDate: {
    fontSize: 12,
    color: '#8B9DC3',
  },
  ratingContainer: {
    flexDirection: 'row',
  },
  star: {
    fontSize: 16,
    marginLeft: 2,
  },
  reviewContent: {
    marginTop: 8,
  },
  serviceType: {
    fontSize: 12,
    color: '#8B9DC3',
    marginBottom: 8,
  },
  comment: {
    fontSize: 14,
    color: '#2D3561',
    lineHeight: 20,
    marginBottom: 12,
  },
  responseContainer: {
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#2D3561',
  },
  responseLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2D3561',
    marginBottom: 4,
  },
  responseText: {
    fontSize: 14,
    color: '#2D3561',
    lineHeight: 18,
  },
  replyButton: {
    backgroundColor: '#F5F7FA',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  replyButtonText: {
    fontSize: 12,
    color: '#2D3561',
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#8B9DC3',
  },
});

export default MyReviewsScreen;
