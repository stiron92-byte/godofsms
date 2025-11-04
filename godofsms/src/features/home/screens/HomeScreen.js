import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { DancheongHeader, TeacherCarousel, ProductCarousel, ReviewCarousel } from '../../../shared';
import { APP_CONFIG } from '../../../config';
import { homeService } from '../../../services/homeService';
import { bookingService } from '../../../services/bookingService';
import { ConsultationRequestModal } from '../../fortune/components';

/**
 * HomeScreen 컴포넌트
 * 
 * 앱의 홈 화면입니다.
 * 메인 대시보드와 주요 기능들을 보여줍니다.
 */
const HomeScreen = () => {
  const navigation = useNavigation();
  
  // 사용자 상태 관리
  const [isLoggedIn, setIsLoggedIn] = useState(global.userInfo?.isLoggedIn || false);
  const [userInfo, setUserInfo] = useState(global.userInfo || null);
  
  // 점사 등록 완료 상태 (실제로는 서버에서 확인, 현재는 false로 초기화)
  const [isRegistrationComplete, setIsRegistrationComplete] = useState(false);
  
  // API 데이터 상태
  const [teachers, setTeachers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [products, setProducts] = useState([]);
  const [menus, setMenus] = useState([]);
  const [stats, setStats] = useState({
    todayReservations: 0,
    monthlyConsultations: 0,
    upcomingReservations: 0,
    completedConsultations: 0
  });
  
  // 로딩 상태
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // 상담신청 모달 상태
  const [consultationModalVisible, setConsultationModalVisible] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  
  // 홈 데이터 로딩
  const loadHomeData = async () => {
    try {
      setIsLoading(true);
      const homeData = await homeService.getHomeData();
      
      setTeachers(homeData.teachers);
      setReviews(homeData.reviews);
      setProducts(homeData.products);
      setMenus(homeData.menus);
      setStats(homeData.stats);
    } catch (error) {
      console.error('홈 데이터 로딩 실패:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 새로고침
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadHomeData();
    setIsRefreshing(false);
  };

  // 사용자 상태 변경 감지
  useEffect(() => {
    const checkUserStatus = () => {
      if (global.userInfo?.isLoggedIn) {
        setIsLoggedIn(true);
        setUserInfo(global.userInfo);
        // 점사 등록 완료 상태는 실제 등록 완료 시에만 true
        // 현재는 등록 완료 상태를 별도로 관리 (서버에서 확인 필요)
        setIsRegistrationComplete(global.userInfo?.isRegistrationComplete || false);
      } else {
        setIsLoggedIn(false);
        setUserInfo(null);
        setIsRegistrationComplete(false);
      }
    };

    // 컴포넌트가 포커스될 때마다 사용자 상태 확인
    const unsubscribe = navigation.addListener('focus', checkUserStatus);
    
    // 초기 상태 확인
    checkUserStatus();

    return unsubscribe;
  }, [navigation]);

  // 컴포넌트 마운트 시 데이터 로딩
  useEffect(() => {
    loadHomeData();
  }, []);

  // 예약목록 기반으로 예정/완료 건수 일치화
  useEffect(() => {
    const syncCounts = async () => {
      if (!global?.userInfo?.isLoggedIn) return;
      const res = await bookingService.getMyBookings();
      if (!Array.isArray(res)) return;
      const now = new Date();
      let upcoming = 0;
      let completed = 0;
      res.forEach((b) => {
        const dateStr = String(b.date);
        const end = String(b.end_time || '').slice(0,5);
        const endIso = end && end.length === 5 ? `${dateStr}T${end}:00` : `${dateStr}T${end}`;
        const endDt = new Date(endIso);
        if (endDt <= now) completed += 1; else upcoming += 1;
      });
      setStats(prev => ({ ...prev, upcomingReservations: upcoming, completedConsultations: completed }));
    };
    syncCounts();
  }, [isLoggedIn]);

  const handleSearch = () => {
    console.log('검색 버튼 클릭');
    // TODO: 검색 기능 구현
  };

  const handleConsult = (teacher) => {
    console.log(`${teacher.name} 선생님 상담하기`);
    if (!global?.userInfo?.isLoggedIn) {
      navigation.navigate('Login');
      return;
    }
    setSelectedTeacher(teacher);
    setConsultationModalVisible(true);
  };

  const handleCloseConsultationModal = () => {
    setConsultationModalVisible(false);
    setSelectedTeacher(null);
  };

  const handleProductPress = (product) => {
    console.log(`${product.name} 상품 보기`);
    // TODO: 상품 상세 페이지로 이동
  };

  const handleRegisterJumsa = () => {
    console.log('점사 등록하기');
    // 점사 탭으로 이동하여 등록 모달 열기
    navigation.navigate('Fortune', { 
      initialTab: 'jumsa',
      openRegistrationModal: true 
    });
  };

  // 후기 데이터는 API로부터 받아온 reviews를 사용
  // 상품 데이터는 API로부터 받아온 products를 사용

  // 정적 데이터는 제거하고 API에서 가져온 데이터만 사용

  // 기능 메뉴 데이터 (API에서 가져온 데이터 사용)
  const menuItems = menus.length > 0 ? menus.map(menu => ({
    id: menu.id,
    emoji: menu.icon,
    title: menu.name,
    description: menu.description,
    onPress: () => {
      if (menu.route === 'FortuneScreen') {
        navigation.navigate('Fortune', { initialTab: 'jumsa' });
      } else if (menu.route === 'ConsultationScreen') {
        navigation.navigate('Consultation');
      } else if (menu.route === 'TeacherScreen') {
        console.log('오늘의 선생님');
      } else if (menu.route === 'FortuneGoodsScreen') {
        navigation.navigate('Fortune', { initialTab: 'products' });
      } else if (menu.route === 'MyPageScreen') {
        navigation.navigate('MyPage');
      } else {
        console.log(`${menu.name} 메뉴 클릭`);
      }
    },
  })) : [
    // 기본 메뉴 (API 데이터가 없을 때)
    {
      id: 1,
      emoji: '🔮',
      title: '점사 보기',
      description: '점사 보기',
      onPress: () => navigation.navigate('Fortune', { initialTab: 'jumsa' }),
    },
    {
      id: 2,
      emoji: '📋',
      title: '상담내역',
      description: '과거 기록',
      onPress: () => navigation.navigate('Consultation'),
    },
    {
      id: 3,
      emoji: '🏛️',
      title: '길물',
      description: '행운상품',
      onPress: () => navigation.navigate('Fortune', { initialTab: 'products' }),
    },
    {
      id: 4,
      emoji: '👤',
      title: '오늘의 선생님',
      description: '오늘의 무당소개',
      onPress: () => console.log('오늘의 무당소개'),
    },
    {
      id: 5,
      emoji: '💝',
      title: '연애운',
      description: '사랑운',
      onPress: () => navigation.navigate('Fortune', { initialTab: 'love' }),
    },
    {
      id: 6,
      emoji: '💰',
      title: '재물운',
      description: '금전운세',
      onPress: () => navigation.navigate('Fortune', { initialTab: 'wealth' }),
    },
    {
      id: 7,
      emoji: '📖',
      title: '사주풀이',
      description: '사주풀이',
      onPress: () => navigation.navigate('Fortune', { initialTab: 'jumsa' }),
    },
    {
      id: 8,
      emoji: '👩‍❤️‍👨',
      title: '궁합소개팅',
      description: '궁합소개팅',
      onPress: () => navigation.navigate('Fortune', { initialTab: 'matching' }),
    },
  ];

  // 로딩 중일 때 표시할 화면
  if (isLoading) {
    return (
      <View style={styles.container}>
        <DancheongHeader onSearchPress={handleSearch} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6B73FF" />
          <Text style={styles.loadingText}>데이터를 불러오는 중...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* 헤더 */}
      <DancheongHeader onSearchPress={handleSearch} />
      
              <ScrollView 
                style={styles.content}
                refreshControl={
                  <RefreshControl
                    refreshing={isRefreshing}
                    onRefresh={handleRefresh}
                    colors={['#6B73FF']}
                    tintColor="#6B73FF"
                  />
                }
              >
        {/* 웰컴 섹션 */}
        <View style={styles.welcomeSection}>
          {isLoggedIn ? (
            // 로그인된 사용자
            <>
              {userInfo?.role === 'shaman' ? (
                // 무당 선생님
                <>
                  <Text style={styles.greetingText}>
                    안녕하세요 {userInfo.name || '아무개'}선생님
                  </Text>
                  
                  {!isRegistrationComplete ? (
                    // 등록 미완료 상태 - 프로그레스 표시
                    <>
                      <View style={styles.progressContent}>
                        {/* 왼쪽 이미지 영역 */}
                        <View style={styles.imageContainer}>
                          <Image 
                            source={userInfo?.profileImage ? { uri: userInfo.profileImage } : require('../../../../assets/basic.png')}
                            style={styles.profileImage}
                            resizeMode="cover"
                          />
                        </View>
                        
                        {/* 오른쪽 텍스트 영역 */}
                        <View style={styles.textContainer}>
                          <Text style={styles.progressDescription}>
                            마지막 단계만 완료하시면 바로 상담을 시작할 수 있어요
                          </Text>
                          <Text style={styles.progressSubDescription}>
                            등록 완료 후 다양한 손님들과 만나보세요
                          </Text>
                          
                          {/* 프로그레스 바 - 텍스트 영역 내부 */}
                          <View style={styles.progressBarContainer}>
                            <View style={styles.progressBar}>
                              <View style={styles.progressFill} />
                            </View>
                            <Text style={styles.progressText}>3단계 중 3단계 완료</Text>
                          </View>
                        </View>
                      </View>
                      
                      {/* 버튼 */}
                      <TouchableOpacity 
                        style={styles.registerButton}
                        onPress={handleRegisterJumsa}
                      >
                        <Text style={styles.registerButtonText}>점사 등록하기</Text>
                      </TouchableOpacity>
                    </>
                  ) : (
                    // 등록 완료 상태 - 통계 표시
                    <View style={styles.statsContent}>
                      {/* 왼쪽 이미지 영역 */}
                      <View style={styles.imageContainer}>
                        <Image 
                          source={userInfo?.profileImage ? { uri: userInfo.profileImage } : require('../../../../assets/basic.png')}
                          style={styles.profileImage}
                          resizeMode="cover"
                        />
                      </View>
                      
                      {/* 오른쪽 통계 영역 */}
                      <View style={styles.textContainer}>
                        <Text style={styles.statsTitle}>
                          오늘의 상담 현황
                        </Text>
                        
                                <View style={styles.statsList}>
                                  <View style={styles.statRow}>
                                    <Text style={styles.statLabel}>오늘예약</Text>
                                    <Text style={styles.statValue}>{stats.todayReservations || 0}건</Text>
                                  </View>
                                  <View style={styles.statRow}>
                                    <Text style={styles.statLabel}>이번달예약</Text>
                                    <Text style={styles.statValue}>{stats.monthlyConsultations || 0}건</Text>
                                  </View>
                                </View>
                      </View>
                    </View>
                  )}
                </>
              ) : (
                // 일반 사용자 (고객)
                <>
                  <Text style={styles.greetingText}>
                    안녕하세요 {userInfo.name || '고객'}님
                  </Text>
                  
                  <View style={styles.statsContent}>
                    {/* 왼쪽 이미지 영역 */}
                    <View style={styles.imageContainer}>
                      <Image 
                        source={userInfo?.profileImage ? { uri: userInfo.profileImage } : require('../../../../assets/basic.png')}
                        style={styles.profileImage}
                        resizeMode="cover"
                      />
                    </View>
                    
                    {/* 오른쪽 통계 영역 */}
                    <View style={styles.textContainer}>
                      <Text style={styles.statsTitle}>
                        나의 상담 현황
                      </Text>
                      
                              <View style={styles.statsList}>
                                <TouchableOpacity
                                  style={styles.statRow}
                                  activeOpacity={0.7}
                                  onPress={() => {
                                    if ((stats.upcomingReservations || 0) > 0) {
                                      navigation.navigate('Consultation', { initialTab: 'reserved' });
                                    }
                                  }}
                                >
                                  <Text style={styles.statLabel}>예정된 상담</Text>
                                  <Text style={styles.statValue}>{stats.upcomingReservations || 0}건</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                  style={styles.statRow}
                                  activeOpacity={0.7}
                                  onPress={() => {
                                    if ((stats.completedConsultations || 0) > 0) {
                                      navigation.navigate('Consultation', { initialTab: 'completed' });
                                    }
                                  }}
                                >
                                  <Text style={styles.statLabel}>완료된 상담</Text>
                                  <Text style={styles.statValue}>{stats.completedConsultations || 0}건</Text>
                                </TouchableOpacity>
                              </View>
                    </View>
                  </View>
                </>
              )}
            </>
          ) : (
            // 비로그인 사용자
            <>
              <Text style={styles.greetingText}>
                안녕하세요 아무개님
              </Text>
              <Text style={styles.welcomeSubtitle}>
                마음속에 있는 깊은 고민을 여기서 같이 나눠요
              </Text>
              
              <View style={styles.statsContent}>
                {/* 왼쪽 이미지 영역 */}
                <View style={styles.imageContainer}>
                  <Image 
                    source={require('../../../../assets/basic.png')} 
                    style={styles.boysImage}
                    resizeMode="cover"
                  />
                </View>
                
                {/* 오른쪽 텍스트 영역 */}
                <View style={styles.textContainer}>
                  <View>
                    <Text style={styles.statsTitle}>
                      보이지 않는 흐름 속에서,
                    </Text>
                    <Text style={styles.statsSubtitle}>
                      당신의 길을 찾아드릴게요.
                    </Text>
                  </View>
                  
                  <TouchableOpacity style={styles.loginButton} onPress={() => navigation.navigate('Login')}>
                    <Text style={styles.loginButtonText}>로그인</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </>
          )}
        </View>

        {/* 오늘의 선생님 캐로셀 */}
        <TeacherCarousel 
          teachers={teachers} 
          onConsultPress={handleConsult}
        />

        {/* 기능 메뉴 영역 */}
        <View style={styles.menuContainer}>
          <View style={styles.menuGrid}>
            {menuItems.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.menuCard}
                onPress={item.onPress}
                activeOpacity={0.7}
              >
                <Text style={styles.menuEmoji}>{item.emoji}</Text>
                <Text style={styles.menuTitle}>{item.title}</Text>
                <Text style={styles.menuDescription}>{item.description}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* 복을 부르는 상품 캐로셀 */}
        <ProductCarousel 
          products={products}
          onProductPress={handleProductPress}
        />

        {/* 사람들의 후기 - API 데이터 사용 */}
        <ReviewCarousel 
          reviews={reviews}
          categories={[]}
        />
      </ScrollView>

      {/* 상담신청 모달 */}
      {consultationModalVisible && (
        <ConsultationRequestModal
          visible={consultationModalVisible}
          teacher={selectedTeacher}
          onClose={handleCloseConsultationModal}
        />
      )}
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
  // 웰컴 섹션
  welcomeSection: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    marginTop: 8,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  welcomeEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: '#2D3561',
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 16,
    lineHeight: 22,
  },
  greetingText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2D3561',
    textAlign: 'center',
    marginBottom: 16,
  },
  registerButton: {
    backgroundColor: '#6B73FF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 25,
    marginTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  registerButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  // 프로그레스 바 스타일
  progressContainer: {
    width: '100%',
    marginTop: 20,
    marginBottom: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  progressTitle: {
    fontSize: 16,
    color: '#2D3561',
    textAlign: 'center',
    marginBottom: 16,
    fontWeight: '600',
  },
  progressContent: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  imageContainer: {
    width: 120,
    height: 120,
    marginRight: 16,
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#F5F7FA',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  imagePlaceholderText: {
    fontSize: 32,
  },
  boysImage: {
    width: 120,
    height: 120,
    borderRadius: 8,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 8,
  },
  textContainer: {
    flex: 1,
    justifyContent: 'space-between',
  },
  progressDescription: {
    fontSize: 14,
    color: '#2D3561',
    fontWeight: '500',
    marginBottom: 4,
    lineHeight: 20,
  },
  progressSubDescription: {
    fontSize: 12,
    color: '#666666',
    lineHeight: 18,
    marginBottom: 12,
  },
  progressBarContainer: {
    marginTop: 'auto',
  },
  progressBar: {
    width: '100%',
    height: 6,
    backgroundColor: '#E0E0E0',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressFill: {
    width: '80%',
    height: '100%',
    backgroundColor: '#6B73FF',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 11,
    color: '#999999',
    textAlign: 'left',
  },
  // 통계 섹션 스타일
  statsContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  statsTitle: {
    fontSize: 16,
    color: '#2D3561',
    fontWeight: '600',
    marginBottom: 4,
  },
  statsSubtitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666666',
    lineHeight: 20,
  },
  statsList: {
    gap: 8,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 0,
  },
  statLabel: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '500',
  },
  statValue: {
    fontSize: 16,
    color: '#6B73FF',
    fontWeight: 'bold',
  },
  // 기능 메뉴 영역
  menuContainer: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2D3561',
    marginBottom: 16,
    marginTop: 8,
  },
  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  menuCard: {
    width: '23%',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  menuEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  menuTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2D3561',
    marginBottom: 2,
    textAlign: 'center',
  },
  menuDescription: {
    fontSize: 10,
    color: '#7F8C8D',
    textAlign: 'center',
  },
  // 로그인 버튼 스타일
  loginButton: {
    backgroundColor: '#6B73FF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginTop: 16,
    alignSelf: 'flex-start',
    shadowColor: '#6B73FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
          loginButtonText: {
            color: '#FFFFFF',
            fontSize: 16,
            fontWeight: '600',
            textAlign: 'center',
          },
          // 로딩 스타일
          loadingContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: '#F5F7FA',
          },
          loadingText: {
            marginTop: 16,
            fontSize: 16,
            color: '#666666',
            fontWeight: '500',
          },
        });

export default HomeScreen;

