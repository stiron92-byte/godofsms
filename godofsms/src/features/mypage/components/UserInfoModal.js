import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
} from 'react-native';

/**
 * UserInfoModal 컴포넌트
 *
 * 사용자 정보를 표시하는 모달 컴포넌트입니다.
 * @param {boolean} visible - 모달 표시 여부
 * @param {Object} userInfo - 사용자 정보 객체
 * @param {Function} onClose - 모달 닫기 함수
 */
const UserInfoModal = ({ visible, userInfo, onClose }) => {
  if (!userInfo) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={onClose}
        />
        <View style={styles.modalContainer}>
          {/* 헤더 */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>내 정보</Text>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            {/* 프로필 섹션 */}
            <View style={styles.profileSection}>
              <Image
                source={userInfo?.user?.profile_image_url ? { uri: userInfo.user.profile_image_url } : { uri: 'https://i.pravatar.cc/150?img=1' }}
                style={styles.profileImage}
              />
              <View style={styles.profileInfo}>
                <Text style={styles.userName}>
                  {(userInfo?.user?.name || (userInfo.role === 'shaman' ? '무당' : '고객'))} 님
                </Text>
                <Text style={styles.userRole}>
                  {userInfo.role === 'shaman' ? '무당선생님' : '고객'}
                </Text>
                <Text style={styles.userEmail}>{userInfo?.user?.email || '-'}</Text>
              </View>
            </View>

            {/* 개인정보 섹션 */}
            <View style={styles.infoSection}>
              <Text style={styles.sectionTitle}>개인정보</Text>
              
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>성별</Text>
                <Text style={styles.infoValue}>
                  {userInfo?.user?.gender === 'M' ? '남자' : (userInfo?.user?.gender === 'F' ? '여자' : '-')}
                </Text>
              </View>
              
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>생년월일</Text>
                <Text style={styles.infoValue}>{userInfo?.user?.birth_date || '-'}</Text>
              </View>
              
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>태어난 시</Text>
                <Text style={styles.infoValue}>
                  {typeof userInfo?.user?.birth_time === 'string' && userInfo.user.birth_time.length >= 5
                    ? userInfo.user.birth_time.slice(0, 5)
                    : (userInfo?.user?.birth_time || '-')}
                </Text>
              </View>
              
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>연락처</Text>
                <Text style={styles.infoValue}>{userInfo?.user?.phone_number || '-'}</Text>
              </View>
            </View>

            {/* 계정 정보 섹션 */}
            <View style={styles.infoSection}>
              <Text style={styles.sectionTitle}>계정 정보</Text>
              
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>아이디</Text>
                <Text style={styles.infoValue}>
                  {userInfo?.user?.email || userInfo?.email || userInfo?.user?.phone_number || '-'}
                </Text>
              </View>
              
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>가입일</Text>
                <Text style={styles.infoValue}>{(userInfo?.user?.created_at || '').toString().split('T')[0] || '-'}</Text>
              </View>
              
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>마지막 로그인</Text>
                <Text style={styles.infoValue}>-</Text>
              </View>
            </View>

            {/* 무당 전용 정보 */}
            {userInfo.role === 'shaman' && (
              <View style={styles.infoSection}>
                <Text style={styles.sectionTitle}>선생님 정보</Text>
                
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>전문 분야</Text>
                  <Text style={styles.infoValue}>사주, 타로, 궁합</Text>
                </View>
                
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>경력</Text>
                  <Text style={styles.infoValue}>15년</Text>
                </View>
                
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>상담 건수</Text>
                  <Text style={styles.infoValue}>1,234건</Text>
                </View>
                
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>평점</Text>
                  <Text style={styles.infoValue}>4.8/5.0</Text>
                </View>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    width: '90%',
    height: '80%',
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D3561',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 18,
    color: '#666',
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D3561',
    marginBottom: 4,
  },
  userRole: {
    fontSize: 16,
    color: '#7F8C8D',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#95A5A6',
  },
  infoSection: {
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3561',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F8F8F8',
  },
  infoLabel: {
    fontSize: 16,
    color: '#7F8C8D',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 16,
    color: '#2D3561',
    fontWeight: '600',
  },
});

export default UserInfoModal;
