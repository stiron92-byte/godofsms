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
 * TeacherCarousel 컴포넌트
 * 
 * 오늘의 선생님을 가로 스크롤로 보여주는 캐로셀 컴포넌트입니다.
 * 
 * @param {Array} teachers - 선생님 데이터 배열
 * @param {Function} onConsultPress - 상담하기 버튼 클릭 핸들러
 */
const TeacherCarousel = ({ teachers, onConsultPress }) => {
  return (
    <View style={styles.teacherSection}>
      <Text style={styles.teacherSectionTitle}>오늘의 선생님</Text>
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={teachers}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.teacherCard}>
            {/* 이미지 영역 */}
            <Image
              source={item.profile_image ? { uri: item.profile_image } : require('../../../assets/mainhoogi.png')}
              style={styles.teacherImage}
            />
            
            {/* 정보 영역 */}
            <View style={styles.teacherInfo}>
              <Text style={styles.teacherName}>이름: {item.name}</Text>
              <Text style={styles.teacherLocation}>평점: {item.rating} ({item.review_count}개 후기)</Text>
              <Text style={styles.teacherSpecialties}>
                전문: {item.specialties ? item.specialties.join(', ') : '타로, 사주'}
              </Text>
            </View>

            {/* 상담하기 버튼 */}
            <TouchableOpacity
              style={styles.consultButton}
              onPress={() => onConsultPress && onConsultPress(item)}
              activeOpacity={0.8}
            >
              <Text style={styles.consultButtonText}>상담하기</Text>
            </TouchableOpacity>
          </View>
        )}
        contentContainerStyle={styles.teacherList}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  teacherSection: {
    marginTop: 16,
    marginBottom: 32,
  },
  teacherSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2D3561',
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  teacherList: {
    paddingHorizontal: 16,
  },
  teacherCard: {
    width: 200,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginRight: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  teacherImage: {
    width: '100%',
    height: 160,
    borderRadius: 12,
    backgroundColor: '#F5F7FA',
    marginBottom: 12,
  },
  teacherInfo: {
    marginBottom: 12,
  },
  teacherName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3561',
    marginBottom: 6,
  },
  teacherLocation: {
    fontSize: 14,
    color: '#7F8C8D',
    marginBottom: 4,
  },
  teacherSpecialties: {
    fontSize: 14,
    color: '#7F8C8D',
  },
  consultButton: {
    backgroundColor: '#2D3561',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  consultButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});

export default TeacherCarousel;

