import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert } from 'react-native';
import { teachersService } from '../../../services/teachersService';

/**
 * ConsultationCard 컴포넌트
 *
 * 상담 내역 카드를 표시하는 컴포넌트입니다.
 * @param {Object} consultation - 상담 정보 객체
 * @param {Function} onPress - 카드 클릭 핸들러
 * @param {Function} getStatusLabel - 상태 라벨 변환 함수
 * @param {Function} getStatusColor - 상태 색상 변환 함수
 * @param {String} userRole - 사용자 역할 (customer, shaman)
 */
const ConsultationCard = ({
  consultation,
  onPress,
  getStatusLabel,
  getStatusColor,
  userRole,
}) => {
  // 선생님 등록 상태 관리
  const [isRegistered, setIsRegistered] = useState(false);

  // 나의 선생님으로 등록하기 핸들러
  const handleRegisterTeacher = (e) => {
    e.stopPropagation(); // 카드 클릭 이벤트 방지
    
    if (!global?.userInfo?.isLoggedIn) {
      Alert.alert('로그인 필요', '즐겨찾기를 사용하려면 로그인해주세요.');
      return;
    }

    Alert.alert(
      '나의 선생님으로 등록',
      `${consultation.teacherName} 선생님을 나의 선생님으로 등록하시겠습니까?`,
      [
        {
          text: '아니오',
          style: 'cancel',
        },
        {
          text: '예, 등록합니다',
          onPress: async () => {
            const teacherId = consultation.teacherId || consultation.teacher_id || consultation.id;
            const res = await teachersService.toggleFavorite(teacherId);
            if (res.success) {
              setIsRegistered(true);
              Alert.alert('완료', '나의 선생님으로 등록되었습니다!');
              // 로컬 즐겨찾기에도 반영 (즉시 MyTeachers에 보이도록)
              await teachersService.addLocalFavorite({
                id: teacherId,
                name: consultation.teacherName,
                profile_image: consultation.teacherImage,
                specialties: consultation.specialties || [],
              });
            } else if (res.code === 401) {
              Alert.alert('로그인 필요', '로그인 후 다시 시도해주세요.');
            } else {
              Alert.alert('실패', '등록에 실패했습니다.');
            }
          },
        },
      ]
    );
  };
  return (
    <TouchableOpacity
      style={styles.consultationCard}
      activeOpacity={0.7}
      onPress={() => onPress(consultation)}
    >
      <View style={styles.cardHeader}>
        <Image
          source={{ uri: consultation.teacherImage }}
          style={styles.teacherImage}
        />
        <View style={styles.headerInfo}>
          <View style={styles.nameRow}>
            <View style={styles.nameContainer}>
              <Text style={styles.teacherName}>{consultation.teacherName}</Text>
              {/* 나의 선생님으로 등록하기 별표 (customer role이고 완료된 상담에만 표시) */}
              {userRole === 'customer' && consultation.status === 'completed' && (
                <TouchableOpacity
                  style={styles.starButton}
                  onPress={handleRegisterTeacher}
                  activeOpacity={0.7}
                >
                  <Text style={styles.starIcon}>
                    {isRegistered ? '⭐' : '☆'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: getStatusColor(consultation.status) },
              ]}
            >
              <Text style={styles.statusText}>
                {getStatusLabel(consultation.status)}
              </Text>
            </View>
          </View>
          <Text style={styles.consultationType}>{consultation.type}</Text>
        </View>
      </View>

      <View style={styles.cardBody}>
        {consultation.consultationType && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>🧭 상담종류</Text>
            <Text style={styles.infoValue}>{consultation.consultationType}</Text>
          </View>
        )}
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>📅 상담일시</Text>
          <Text style={styles.infoValue}>
            {consultation.date} {consultation.time}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>💰 상담료</Text>
          <Text style={styles.infoValue}>
            {consultation.price.toLocaleString('ko-KR')}원
          </Text>
        </View>
      {consultation.review && (
        <View style={styles.reviewSection}>
          <Text style={styles.reviewLabel}>내 후기</Text>
          <Text style={styles.reviewText}>{consultation.review}</Text>
        </View>
      )}
      {consultation.status === 'completed' && !consultation.review && (
        <View style={styles.noReviewSection}>
          <Text style={styles.noReviewText}>아직 후기를 작성하지 않았습니다</Text>
        </View>
      )}
    </View>
  </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  consultationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  teacherImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F5F7FA',
  },
  headerInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  teacherName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3561',
    marginRight: 8,
  },
  starButton: {
    padding: 4,
  },
  starIcon: {
    fontSize: 20,
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  consultationType: {
    fontSize: 14,
    color: '#7F8C8D',
  },
  consultationMethod: {
    fontSize: 12,
    color: '#2D3561',
    fontWeight: '600',
    marginTop: 4,
    backgroundColor: '#EBF0F7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  cardBody: {
    borderTopWidth: 1,
    borderTopColor: '#F5F7FA',
    paddingTop: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: '#7F8C8D',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3561',
  },
  reviewSection: {
    marginTop: 12,
    backgroundColor: '#F5F7FA',
    padding: 12,
    borderRadius: 8,
  },
  reviewLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2D3561',
    marginBottom: 6,
  },
  reviewText: {
    fontSize: 14,
    color: '#4A5568',
    lineHeight: 20,
  },
  noReviewSection: {
    marginTop: 12,
    backgroundColor: '#FFF9E6',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#FFB84D',
  },
  noReviewText: {
    fontSize: 13,
    color: '#95A5A6',
    textAlign: 'center',
  },
});

export default ConsultationCard;

