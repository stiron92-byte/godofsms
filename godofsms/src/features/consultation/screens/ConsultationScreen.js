import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { DancheongHeader, TabBar } from '../../../shared';
import { bookingService } from '../../../services/bookingService';
import { ConsultationCard, ConsultationDetailModal } from '../components';

/**
 * ConsultationScreen 컴포넌트
 * 
 * 상담 내역을 확인하는 화면입니다.
 * 과거 상담 기록과 결과를 조회할 수 있습니다.
 */
const ConsultationScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  
  // 사용자 역할 설정 (전역 상태에서 가져오기)
  const userRole = global.userInfo?.role || 'customer';
  
  // 탭 데이터: 고객은 예약/완료만 노출
  const tabs = userRole === 'shaman' 
    ? [
        { key: 'reserved', label: '예약' },
        { key: 'completed', label: '완료' },
      ]
    : [
        { key: 'reserved', label: '예약' },
        { key: 'completed', label: '완료' },
      ];

  // initialTab 파라미터가 있으면 해당 탭을 선택, 없으면 첫 번째 탭 선택
  const initialTab = route.params?.initialTab || tabs[0].key;
  const [selectedTab, setSelectedTab] = useState(initialTab);
  
  // route.params.initialTab이 변경될 때 selectedTab 업데이트
  useEffect(() => {
    if (route.params?.initialTab) {
      setSelectedTab(route.params.initialTab);
    }
  }, [route.params?.initialTab]);
  
  // 모달 상태 관리
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedConsultation, setSelectedConsultation] = useState(null);
  
  // 월별 정렬을 위한 상태 (shaman일 때만 사용)
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  
  // 잡힌 예약만 보기 체크박스 상태
  const [showReservedOnly, setShowReservedOnly] = useState(false);

  const handleSearch = () => {
    console.log('상담내역 검색');
    // TODO: 검색 기능 구현
  };

  // 점사 탭으로 이동
  const goToFortune = () => {
    navigation.navigate('Fortune');
  };

  // 월 변경 핸들러 (shaman일 때만 사용)
  const handleMonthChange = (direction) => {
    const newMonth = new Date(selectedMonth);
    if (direction === 'prev') {
      newMonth.setMonth(newMonth.getMonth() - 1);
    } else {
      newMonth.setMonth(newMonth.getMonth() + 1);
    }
    setSelectedMonth(newMonth);
  };

  // 월별로 상담내역 그룹화 (shaman일 때만 사용)
  const groupConsultationsByMonth = (consultations) => {
    const grouped = {};
    consultations.forEach(consultation => {
      const date = new Date(consultation.date);
      const monthKey = `${date.getFullYear()}-${date.getMonth()}`;
      if (!grouped[monthKey]) {
        grouped[monthKey] = [];
      }
      grouped[monthKey].push(consultation);
    });
    return grouped;
  };

  // 상담 내역 클릭 핸들러
  const handleConsultationPress = (consultation) => {
    if (consultation.status === 'completed' || consultation.status === 'reserved') {
      setSelectedConsultation(consultation);
      setModalVisible(true);
    } else if (consultation.status === 'ongoing') {
      if (consultation.consultationType === '채팅상담') {
        // 진행중인 채팅상담인 경우 채팅방으로 이동
        navigation.navigate('ChatRoom', { consultation });
      } else if (consultation.consultationType === '전화상담') {
        // 진행중인 전화상담인 경우
        if (userRole === 'shaman') {
          // 무당선생님인 경우 전화 수신 화면으로 이동
          navigation.navigate('ShamanPhoneCall', { consultation });
        } else {
          // 고객인 경우 전화 걸기 화면으로 이동
          navigation.navigate('PhoneCall', { consultation });
        }
      }
    }
  };

  // 모달 닫기
  const closeModal = () => {
    setModalVisible(false);
    setSelectedConsultation(null);
  };

  // API에서 가져온 상담 데이터
  const [consultations, setConsultations] = useState([]);

  useEffect(() => {
    const fetchConsultations = async () => {
      // 로그인 안된 경우는 화면에서 빈 상태로 두고 네비가드가 처리
      if (!global?.userInfo?.isLoggedIn) {
        setConsultations([]);
        return;
      }
      const res = await bookingService.getMyBookings();
      if (Array.isArray(res)) {
        // 백엔드 응답을 화면 카드 포맷으로 매핑
        const mapped = res.map((b) => {
          const teacherName = b?.teacher?.name || '선생님';
          const teacherImage = b?.teacher?.profile_image || null;
          const teacherId = b?.teacher?.id || b?.shaman_id || null;
          const dateStr = String(b.date);
          const start = String(b.start_time).slice(0,5);
          const end = String(b.end_time).slice(0,5);
          const status = String(b.status).toLowerCase();
          const typeLabel = b.consultation_type === 'call' ? '전화상담' : (b.consultation_type === 'chat' ? '채팅상담' : '상담');
          // 종료 시점 기준 완료/예약 파생 상태 계산
          const endDate = new Date(dateStr + 'T' + (end.length === 5 ? end + ':00' : end));
          const derivedStatus = endDate <= new Date() ? 'completed' : 'reserved';
          return {
            id: b.id,
            consultationId: b.consultation_id || null,
            teacherId,
            teacherName,
            teacherImage,
            type: '',
            consultationType: typeLabel,
            date: dateStr,
            time: start,
            status: derivedStatus || status,
            price: b.total_price || 0,
            review: b.review?.comment || null,
            endTime: end,
          };
        });
        setConsultations(mapped);
      } else if (res?.error?.code === 401) {
        setConsultations([]);
      } else {
        setConsultations([]);
      }
    };
    fetchConsultations();
  }, [selectedTab]);

  // 탭에 따라 파생 상태로 필터링 (예약/완료)
  const getFilteredConsultations = () => {
    if (!Array.isArray(consultations)) return [];
    if (selectedTab === 'completed') {
      return consultations.filter((c) => c.status === 'completed');
    }
    // 기본: 예약 탭
    return consultations.filter((c) => c.status !== 'completed');
  };

  // 상태별 한글 라벨
  const getStatusLabel = (status) => {
    switch (status) {
      case 'reserved': return '예약됨';
      case 'ongoing': return '진행중';
      case 'completed': return '완료';
      default: return status;
    }
  };

  // 상태별 색상
  const getStatusColor = (status) => {
    switch (status) {
      case 'reserved': return '#3498DB';
      case 'ongoing': return '#FF6B35';
      case 'completed': return '#27AE60';
      default: return '#95A5A6';
    }
  };

  // 월별 필터링이 필요한 탭인지 확인
  const needsMonthFilter = false;

  // 선택된 탭에 따른 컨텐츠 렌더링
  const renderTabContent = () => {
    const filteredConsultations = getFilteredConsultations();

    return (
      <View style={styles.tabContent}>
        {/* 예약 탭에서만 체크박스 표시 */}
        {selectedTab === 'reserved' && (
          <View style={styles.checkboxContainer}>
            <TouchableOpacity 
              style={styles.checkboxRow}
              onPress={() => setShowReservedOnly(!showReservedOnly)}
            >
              <View style={[styles.checkbox, showReservedOnly && styles.checkboxSelected]}>
                {showReservedOnly && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.checkboxLabel}>잡힌 예약만 보기</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* 월별 필터링 (예약, 완료 탭에만 표시, 체크박스가 해제된 경우에만) */}
        {needsMonthFilter && !showReservedOnly && (
          <View style={styles.monthPicker}>
            <TouchableOpacity 
              style={styles.monthButton} 
              onPress={() => handleMonthChange('prev')}
            >
              <Text style={styles.monthButtonText}>‹</Text>
            </TouchableOpacity>
            <Text style={styles.monthText}>
              {selectedMonth.getFullYear()}년 {selectedMonth.getMonth() + 1}월
            </Text>
            <TouchableOpacity 
              style={styles.monthButton} 
              onPress={() => handleMonthChange('next')}
            >
              <Text style={styles.monthButtonText}>›</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* 상담내역 리스트 또는 빈 상태 */}
        {filteredConsultations.length === 0 ? (
          <View style={styles.emptySection}>
            <Text style={styles.emoji}>📋</Text>
            <Text style={styles.message}>상담 내역이 없습니다</Text>
            <Text style={styles.description}>
              {needsMonthFilter 
                ? '선택한 월에 상담 내역이 없습니다' 
                : userRole === 'shaman' && selectedTab === 'ongoing'
                  ? '아직 진행중인 상담이 없어요. 곧 예약이 올 거예요! 💪'
                  : '점사를 통해 첫 상담을 시작해보세요'
              }
            </Text>
            {(selectedTab === 'ongoing' || selectedTab === 'all') && userRole !== 'shaman' && (
              <TouchableOpacity style={styles.fortuneButton} onPress={goToFortune}>
                <Text style={styles.fortuneButtonText}>점사 보러가기</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <FlatList
            data={filteredConsultations}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <ConsultationCard
                consultation={item}
                onPress={handleConsultationPress}
                getStatusLabel={getStatusLabel}
                getStatusColor={getStatusColor}
                userRole={userRole}
              />
            )}
            style={styles.listContainer}
            showsVerticalScrollIndicator={false}
            // 무한스크롤을 위한 설정 (실제로는 API 호출)
            onEndReached={() => {
              // TODO: 더 많은 데이터 로드
              console.log('더 많은 데이터 로드');
            }}
            onEndReachedThreshold={0.1}
          />
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* 단청 헤더 */}
      <DancheongHeader onSearchPress={handleSearch} />
      
      {/* 탭바 */}
      <TabBar
        tabs={tabs}
        selectedTab={selectedTab}
        onTabPress={setSelectedTab}
      />

      <View style={styles.content}>
        {renderTabContent()}
      </View>

      {/* 상담 내용 상세 모달 */}
      <ConsultationDetailModal
        visible={modalVisible}
        consultation={selectedConsultation}
        onClose={closeModal}
        userRole={userRole}
      />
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
  tabContent: {
    flex: 1,
  },
  // 월 선택 picker 스타일 (탭 내부용)
  monthPicker: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  monthButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F7FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 16,
  },
  monthButtonText: {
    fontSize: 24,
    color: '#2D3561',
    fontWeight: '600',
  },
  monthText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3561',
    minWidth: 120,
    textAlign: 'center',
  },
  emptySection: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    marginTop: 16,
    padding: 40,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  emoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  message: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3561',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#7F8C8D',
    textAlign: 'center',
    marginBottom: 20,
  },
  fortuneButton: {
    backgroundColor: '#2D3561',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 10,
    marginTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  fortuneButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  listContainer: {
    padding: 16,
  },
  // 체크박스 관련 스타일
  checkboxContainer: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    marginBottom: 8,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#8B9DC3',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  checkboxSelected: {
    backgroundColor: '#2D3561',
    borderColor: '#2D3561',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  checkboxLabel: {
    fontSize: 16,
    color: '#2D3561',
    fontWeight: '500',
  },
});

export default ConsultationScreen;

