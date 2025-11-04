import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Modal,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { DancheongHeader } from '../../../shared';
import { APP_CONFIG } from '../../../config';
import { UserInfoModal } from '../components';
import { usersService } from '../../../services/usersService';

/**
 * MyPageScreen 컴포넌트
 * 
 * 마이페이지 화면입니다.
 * 사용자 정보 및 앱 설정을 관리합니다.
 */
const MyPageScreen = () => {
  const navigation = useNavigation();
  // 로그인 상태 (전역 상태에서 가져오기)
  const [isLoggedIn, setIsLoggedIn] = useState(global.userInfo?.isLoggedIn || false);
  const [userInfo, setUserInfo] = useState(global.userInfo || null);
  
  // 모달 상태
  const [userInfoModalVisible, setUserInfoModalVisible] = useState(false);
  const [commissionModalVisible, setCommissionModalVisible] = useState(false);
  
  // 전역 상태 변경 감지 및 프로필 로드
  useEffect(() => {
    const checkUserStatus = () => {
      if (global.userInfo?.isLoggedIn) {
        setIsLoggedIn(true);
        // 최신 프로필 동기화
        usersService.getProfile().then((res) => {
          if (res.success && res.user) {
            const merged = { ...(global.userInfo || {}), user: res.user };
            global.userInfo = { ...merged, isLoggedIn: true, role: res.user?.user_type === 'shaman' ? 'shaman' : (res.user?.user_type === 'admin' ? 'master' : 'customer') };
            setUserInfo(global.userInfo);
          } else if (res.code === 401) {
            setIsLoggedIn(false);
            setUserInfo(null);
          }
        });
      } else {
        setIsLoggedIn(false);
        setUserInfo(null);
      }
    };

    // 컴포넌트가 포커스될 때마다 사용자 상태 확인
    const unsubscribe = navigation.addListener('focus', checkUserStatus);
    
    // 초기 상태 확인
    checkUserStatus();

    return unsubscribe;
  }, [navigation]);
  
  const handleSearch = () => {
    console.log('마이페이지 검색');
    // TODO: 검색 기능 구현
  };

  const handleLogin = () => {
    navigation.navigate('Login');
  };

  const handleSignUp = () => {
    console.log('회원가입');
    // TODO: 회원가입 화면으로 이동
  };

  const handleLogout = () => {
    // 전역 상태 초기화
    global.userInfo = null;
    setIsLoggedIn(false);
    setUserInfo(null);
  };

  const handleUserInfoPress = () => {
    setUserInfoModalVisible(true);
  };

  const handleCloseUserInfoModal = () => {
    setUserInfoModalVisible(false);
  };

  const handleCloseCommissionModal = () => {
    setCommissionModalVisible(false);
  };

  const handleMenuPress = (menuType) => {
    console.log(`${menuType} 메뉴 클릭`);
    
    if (menuType === 'profile') {
      navigation.navigate('ProfileEdit');
    } else if (menuType === 'consultation') {
      // 상담내역 탭으로 이동
      navigation.navigate('Main', { screen: 'Consultation' });
    } else if (menuType === 'payment') {
      // 결제내역 페이지로 이동
      navigation.navigate('PaymentHistory');
    } else if (menuType === 'settlement') {
      // 정산내역 페이지로 이동
      navigation.navigate('SettlementHistory');
    } else if (menuType === 'myReviews') {
      // 나의 리뷰 페이지로 이동
      navigation.navigate('MyReviews');
    } else if (menuType === 'myTeacher') {
      // 나의 선생님 목록
      navigation.navigate('MyTeachers');
    } else if (menuType === 'commissionPolicy') {
      // 수수료 정책 모달 표시
      setCommissionModalVisible(true);
    } else if (menuType === 'support') {
      // 고객센터 화면으로 이동
      navigation.navigate('Support');
    } else if (menuType === 'faq') {
      // FAQ 화면으로 이동
      navigation.navigate('FAQ');
    } else if (menuType === 'inquiry') {
      navigation.navigate('Inquiry');
    } else {
      // TODO: 다른 메뉴별 화면으로 이동
    }
  };

  return (
    <View style={styles.container}>
      {/* 단청 헤더 */}
      <DancheongHeader onSearchPress={handleSearch} />
      
      <ScrollView style={styles.content}>
        {isLoggedIn ? (
          // 로그인된 상태
          <>
            {/* 프로필 섹션 */}
            <View style={styles.profileSection}>
              <View style={styles.profileHeader}>
                <Image
                  source={userInfo?.user?.profile_image_url ? { uri: userInfo.user.profile_image_url } : { uri: 'https://i.pravatar.cc/150?img=1' }}
                  style={styles.profileImage}
                />
                <View style={styles.profileInfo}>
                  <Text style={styles.profileName}>
                    {(userInfo?.user?.name || (userInfo?.role === 'master' ? '마스터' : '고객'))} 님
                  </Text>
                  <TouchableOpacity style={styles.infoButton} onPress={handleUserInfoPress}>
                    <Text style={styles.infoButtonText}>내 정보 확인 ›</Text>
                  </TouchableOpacity>
                </View>
              </View>
              
              {/* 개인정보 섹션 */}
              <View style={styles.benefitsSection}>
              <View style={styles.benefitRow}>
                  <Text style={styles.benefitLabel}>성별</Text>
                  <Text style={styles.benefitValue}>
                    {userInfo?.user?.gender === 'M' ? '남자' : (userInfo?.user?.gender === 'F' ? '여자' : '-')}
                  </Text>
                </View>
                <View style={styles.benefitRow}>
                  <Text style={styles.benefitLabel}>생년월일</Text>
                  <Text style={styles.benefitValue}>{userInfo?.user?.birth_date || '-'}</Text>
                </View>
                <View style={styles.benefitRow}>
                  <Text style={styles.benefitLabel}>태어난 시</Text>
                  <Text style={styles.benefitValue}>
                    {typeof userInfo?.user?.birth_time === 'string' && userInfo.user.birth_time.length >= 5
                      ? userInfo.user.birth_time.slice(0,5)
                      : (userInfo?.user?.birth_time || '-')}
                  </Text>
                </View>
                {userInfo?.role === 'shaman' && (
                  <TouchableOpacity 
                    style={styles.benefitRow}
                    onPress={() => handleMenuPress('commissionPolicy')}
                  >
                    <Text style={styles.benefitLabel}>수수료 혜택</Text>
                    <Text style={styles.benefitText}>수수료 정책 확인 ›</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* 주요 기능 섹션 */}
            <View style={styles.mainFeaturesSection}>
              <TouchableOpacity 
                style={styles.featureCard}
                onPress={() => handleMenuPress('consultation')}
                activeOpacity={0.7}
              >
                <View style={styles.featureIcon}>
                  <Text style={styles.featureEmoji}>📋</Text>
                </View>
                <Text style={styles.featureCardText}>상담내역</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.featureCard}
                onPress={() => handleMenuPress(userInfo?.role === 'shaman' ? 'settlement' : 'payment')}
                activeOpacity={0.7}
              >
                <View style={styles.featureIcon}>
                  <Text style={styles.featureEmoji}>{userInfo?.role === 'shaman' ? '💰' : '💳'}</Text>
                </View>
                <Text style={styles.featureCardText}>
                  {userInfo?.role === 'shaman' ? '정산내역' : '결제내역'}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.featureCard}
                onPress={() => handleMenuPress('profile')}
                activeOpacity={0.7}
              >
                <View style={styles.featureIcon}>
                  <Text style={styles.featureEmoji}>👤</Text>
                </View>
                <Text style={styles.featureCardText}>프로필 관리</Text>
              </TouchableOpacity>
            </View>

            {/* 메뉴 섹션 */}
            <View style={styles.menuSection}>
              <TouchableOpacity 
                style={styles.menuItem}
                onPress={() => handleMenuPress(userInfo?.role === 'shaman' ? 'customers' : 'myTeacher')}
              >
                <Text style={styles.menuEmoji}>{userInfo?.role === 'shaman' ? '👥' : '👨‍🏫'}</Text>
                <Text style={styles.menuText}>
                  {userInfo?.role === 'shaman' ? '나의 단골고객' : '나의 선생님'}
                </Text>
                <Text style={styles.menuArrow}>›</Text>
              </TouchableOpacity>
              
              {/* shaman 역할일 때만 나의 리뷰 버튼 표시 */}
              {userInfo?.role === 'shaman' && (
                <TouchableOpacity 
                  style={styles.menuItem}
                  onPress={() => handleMenuPress('myReviews')}
                >
                  <Text style={styles.menuEmoji}>⭐</Text>
                  <Text style={styles.menuText}>나의 리뷰</Text>
                  <Text style={styles.menuArrow}>›</Text>
                </TouchableOpacity>
              )}
              
              <TouchableOpacity 
                style={styles.menuItem}
                onPress={() => handleMenuPress('event')}
              >
                <Text style={styles.menuEmoji}>🎉</Text>
                <Text style={styles.menuText}>이벤트</Text>
                <Text style={styles.menuArrow}>›</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.menuItem}
                onPress={() => handleMenuPress('coupon')}
              >
                <Text style={styles.menuEmoji}>🎫</Text>
                <Text style={styles.menuText}>쿠폰함</Text>
                <Text style={styles.menuArrow}>›</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.menuItem}
                onPress={() => handleMenuPress('support')}
              >
                <Text style={styles.menuEmoji}>📞</Text>
                <Text style={styles.menuText}>고객센터</Text>
                <Text style={styles.menuArrow}>›</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.menuItem}
                onPress={() => handleMenuPress('faq')}
              >
                <Text style={styles.menuEmoji}>❓</Text>
                <Text style={styles.menuText}>FAQ</Text>
                <Text style={styles.menuArrow}>›</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.menuItem}
                onPress={() => handleMenuPress('inquiry')}
              >
                <Text style={styles.menuEmoji}>✉️</Text>
                <Text style={styles.menuText}>1:1 문의</Text>
                <Text style={styles.menuArrow}>›</Text>
              </TouchableOpacity>
              
              {/* 로그아웃 버튼 */}
              <TouchableOpacity 
                style={[styles.menuItem, styles.logoutItem]}
                onPress={handleLogout}
              >
                <Text style={styles.menuEmoji}>🚪</Text>
                <Text style={[styles.menuText, styles.logoutText]}>로그아웃</Text>
                <Text style={styles.menuArrow}>›</Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          // 비로그인 상태
          <>
            {/* 비로그인 프로필 섹션 */}
            <View style={styles.profileSection}>
              <View style={styles.profileHeader}>
                <View style={styles.guestProfileImage}>
                  <Text style={styles.guestEmoji}>👤</Text>
                </View>
                <View style={styles.profileInfo}>
                  <Text style={styles.profileName}>로그인이 필요합니다</Text>
                  <TouchableOpacity style={styles.infoButton}>
                    <Text style={styles.infoButtonText}>더 많은 기능 이용하기 ›</Text>
                  </TouchableOpacity>
                </View>
              </View>
              
              {/* 인증 버튼 섹션 */}
              <View style={styles.authSection}>
                <View style={styles.authButtons}>
                  <TouchableOpacity 
                    style={styles.loginButton}
                    onPress={handleLogin}
                  >
                    <Text style={styles.loginButtonText}>로그인</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={styles.signUpButton}
                    onPress={handleSignUp}
                  >
                    <Text style={styles.signUpButtonText}>회원가입</Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.authDescription}>
                  천신만신에서 더 많은 기능을 이용해보세요
                </Text>
              </View>
            </View>

            {/* 비로그인 메뉴 섹션 */}
            <View style={styles.menuSection}>
              <Text style={styles.sectionTitle}>서비스</Text>
              
              <TouchableOpacity 
                style={styles.menuItem}
                onPress={() => handleMenuPress('about')}
              >
                <Text style={styles.menuEmoji}>ℹ️</Text>
                <Text style={styles.menuText}>서비스 소개</Text>
                <Text style={styles.menuArrow}>›</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.menuItem}
                onPress={() => handleMenuPress('privacy')}
              >
                <Text style={styles.menuEmoji}>🔒</Text>
                <Text style={styles.menuText}>개인정보 처리방침</Text>
                <Text style={styles.menuArrow}>›</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.menuItem}
                onPress={() => handleMenuPress('support')}
              >
                <Text style={styles.menuEmoji}>📞</Text>
                <Text style={styles.menuText}>고객센터</Text>
                <Text style={styles.menuArrow}>›</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {/* 버전 정보 */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            {APP_CONFIG.name} v{APP_CONFIG.version}
          </Text>
                </View>
              </ScrollView>

              {/* 사용자 정보 모달 */}
              <UserInfoModal
                visible={userInfoModalVisible}
                userInfo={userInfo}
                onClose={handleCloseUserInfoModal}
              />

              {/* 수수료 정책 모달 */}
              <Modal
                visible={commissionModalVisible}
                transparent={true}
                animationType="slide"
                onRequestClose={handleCloseCommissionModal}
              >
                <View style={styles.modalOverlay}>
                  <View style={styles.commissionModal}>
                    <View style={styles.commissionModalHeader}>
                      <Text style={styles.commissionModalTitle}>수수료 정책</Text>
                      <TouchableOpacity 
                        style={styles.commissionModalCloseButton}
                        onPress={handleCloseCommissionModal}
                      >
                        <Text style={styles.commissionModalCloseText}>✕</Text>
                      </TouchableOpacity>
                    </View>
                    
                    <ScrollView style={styles.commissionModalContent}>
                      <View style={styles.commissionSection}>
                        <Text style={styles.commissionSectionTitle}>현재 수수료 정책</Text>
                        <View style={styles.commissionCard}>
                          <View style={styles.commissionRow}>
                            <Text style={styles.commissionLabel}>무당 선생님</Text>
                            <Text style={styles.commissionValue}>70%</Text>
                          </View>
                          <View style={styles.commissionRow}>
                            <Text style={styles.commissionLabel}>회사</Text>
                            <Text style={styles.commissionValue}>30%</Text>
                          </View>
                        </View>
                        <Text style={styles.commissionDescription}>
                          상담비용의 70%는 무당 선생님께, 30%는 회사에서 가져갑니다.
                        </Text>
                      </View>

                      <View style={styles.commissionSection}>
                        <Text style={styles.commissionSectionTitle}>등급별 수수료 (예정)</Text>
                        <View style={styles.commissionCard}>
                          <View style={styles.commissionRow}>
                            <Text style={styles.commissionLabel}>🥉 일반 무당</Text>
                            <Text style={styles.commissionValue}>70%</Text>
                          </View>
                          <View style={styles.commissionRow}>
                            <Text style={styles.commissionLabel}>🥈 중급 무당</Text>
                            <Text style={styles.commissionValue}>75%</Text>
                          </View>
                          <View style={styles.commissionRow}>
                            <Text style={styles.commissionLabel}>🥇 고급 무당</Text>
                            <Text style={styles.commissionValue}>80%</Text>
                          </View>
                        </View>
                        <Text style={styles.commissionDescription}>
                          등급이 높을수록 더 많은 수수료를 받을 수 있습니다.
                          등급은 상담 횟수, 고객 만족도, 리뷰 점수 등을 종합하여 결정됩니다.
                        </Text>
                      </View>

                      <View style={styles.commissionSection}>
                        <Text style={styles.commissionSectionTitle}>정산 일정</Text>
                        <View style={styles.commissionCard}>
                          <View style={styles.commissionRow}>
                            <Text style={styles.commissionLabel}>자동 정산</Text>
                            <Text style={styles.commissionValue}>매월 말일</Text>
                          </View>
                          <View style={styles.commissionRow}>
                            <Text style={styles.commissionLabel}>수동 정산</Text>
                            <Text style={styles.commissionValue}>언제든 가능</Text>
                          </View>
                        </View>
                        <Text style={styles.commissionDescription}>
                          매월 말일에 자동으로 정산되며, 필요시 언제든 미리 정산받을 수 있습니다.
                        </Text>
                      </View>
                    </ScrollView>
                  </View>
                </View>
              </Modal>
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
  },
  // 프로필 섹션
  profileSection: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    marginTop: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  profileImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
  },
  profileEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D3561',
    marginBottom: 4,
  },
  infoButton: {
    alignSelf: 'flex-start',
  },
  infoButtonText: {
    fontSize: 14,
    color: '#7F8C8D',
  },
  // 혜택 섹션
  benefitsSection: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
  },
  benefitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  benefitLabel: {
    fontSize: 15,
    color: '#7F8C8D',
  },
  benefitValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2D3561',
  },
  customerTier: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  crownIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  tierText: {
    fontSize: 15,
    color: '#7F8C8D',
  },
  benefitText: {
    fontSize: 15,
    color: '#7F8C8D',
  },
  // 비로그인 상태 스타일
  guestProfileImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F5F7FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  guestEmoji: {
    fontSize: 32,
  },
  // 인증 섹션
  authSection: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
  },
  authButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  loginButton: {
    flex: 1,
    backgroundColor: '#2D3561',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  signUpButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#2D3561',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  signUpButtonText: {
    color: '#2D3561',
    fontSize: 16,
    fontWeight: '600',
  },
  authDescription: {
    fontSize: 14,
    color: '#7F8C8D',
    textAlign: 'center',
  },
  // 주요 기능 카드 섹션
  mainFeaturesSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginBottom: 16,
    gap: 6,
  },
  featureCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 20,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    height: 100,
    maxWidth: '32%',
  },
  featureIcon: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureEmoji: {
    fontSize: 28,
  },
  featureCardText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2D3561',
    textAlign: 'center',
    lineHeight: 16,
  },
  profileDescription: {
    fontSize: 14,
    color: '#7F8C8D',
    textAlign: 'center',
    marginBottom: 24,
  },
  // 메뉴 섹션
  menuSection: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D3561',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#F8F9FA',
    borderBottomWidth: 1,
    borderBottomColor: '#F5F7FA',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F7FA',
  },
  menuEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    color: '#2D3561',
    fontWeight: '500',
  },
  menuArrow: {
    fontSize: 18,
    color: '#7F8C8D',
    fontWeight: '600',
  },
  // 로그아웃 스타일
  logoutItem: {
    borderTopWidth: 1,
    borderTopColor: '#E8ECF4',
    marginTop: 8,
  },
  logoutText: {
    color: '#E74C3C',
  },
  // 푸터
  footer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  footerText: {
    fontSize: 12,
    color: '#95A5A6',
  },
  // 수수료 정책 모달 스타일
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  commissionModal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    width: '90%',
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  commissionModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  commissionModalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D3561',
  },
  commissionModalCloseButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F5F7FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  commissionModalCloseText: {
    fontSize: 16,
    color: '#8B9DC3',
    fontWeight: '600',
  },
  commissionModalContent: {
    padding: 20,
  },
  commissionSection: {
    marginBottom: 24,
  },
  commissionSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3561',
    marginBottom: 12,
  },
  commissionCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  commissionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  commissionLabel: {
    fontSize: 16,
    color: '#2D3561',
    fontWeight: '500',
  },
  commissionValue: {
    fontSize: 16,
    color: '#2D3561',
    fontWeight: '700',
  },
  commissionDescription: {
    fontSize: 14,
    color: '#8B9DC3',
    lineHeight: 20,
  },
});

export default MyPageScreen;

