import React, { useState, useMemo, useRef, useEffect } from 'react';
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
 * SettlementHistoryScreen 컴포넌트
 *
 * 정산내역을 확인하고 정산받을 수 있는 화면입니다.
 */
const SettlementHistoryScreen = () => {
  const navigation = useNavigation();
  const scrollViewRef = useRef(null);

  // 현재 선택된 월 상태
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  
  // 선택된 정산 항목들
  const [selectedSettlements, setSelectedSettlements] = useState(new Set());

  // 정산내역 데이터 (실제로는 API에서 가져올 데이터)
  const [settlementHistory] = useState([
    {
      id: '1',
      date: '2025-10-20',
      time: '14:30',
      customerName: '김고객',
      service: '전화상담 (40분)',
      amount: 49000,
      status: '미정산',
      paymentMethod: '카드',
      commission: 34300, // 70% 수수료
    },
    {
      id: '2',
      date: '2025-10-18',
      time: '10:15',
      customerName: '이고객',
      service: '채팅상담 (60분)',
      amount: 70000,
      status: '미정산',
      paymentMethod: '카드',
      commission: 49000,
    },
    {
      id: '3',
      date: '2025-10-15',
      time: '16:45',
      customerName: '박고객',
      service: '방문상담 (60분)',
      amount: 49000,
      status: '미정산',
      paymentMethod: '카드',
      commission: 34300,
    },
    {
      id: '4',
      date: '2025-10-12',
      time: '09:30',
      customerName: '최고객',
      service: '전화상담 (20분)',
      amount: 35000,
      status: '정산완료',
      paymentMethod: '카드',
      commission: 24500,
    },
    {
      id: '5',
      date: '2025-09-28',
      time: '15:20',
      customerName: '정고객',
      service: '채팅상담 (40분)',
      amount: 49000,
      status: '정산완료',
      paymentMethod: '카드',
      commission: 34300,
    },
    {
      id: '6',
      date: '2025-09-25',
      time: '11:45',
      customerName: '한고객',
      service: '전화상담 (60분)',
      amount: 70000,
      status: '정산완료',
      paymentMethod: '카드',
      commission: 49000,
    },
    {
      id: '7',
      date: '2025-08-30',
      time: '13:15',
      customerName: '김고객2',
      service: '방문상담 (60분)',
      amount: 49000,
      status: '정산완료',
      paymentMethod: '카드',
      commission: 34300,
    },
    {
      id: '8',
      date: '2025-08-15',
      time: '16:30',
      customerName: '이고객2',
      service: '전화상담 (20분)',
      amount: 35000,
      status: '정산완료',
      paymentMethod: '카드',
      commission: 24500,
    },
  ]);

  // 월별 필터링된 데이터
  const filteredSettlementHistory = useMemo(() => {
    return settlementHistory.filter(item => {
      const itemDate = new Date(item.date);
      const itemMonth = itemDate.getMonth() + 1;
      const itemYear = itemDate.getFullYear();
      return itemMonth === currentMonth && itemYear === currentYear;
    });
  }, [settlementHistory, currentMonth, currentYear]);

  // 미정산 항목만 필터링
  const unsettledItems = useMemo(() => {
    return filteredSettlementHistory.filter(item => item.status === '미정산');
  }, [filteredSettlementHistory]);

  // 선택된 항목들의 총 정산 금액
  const selectedTotalAmount = useMemo(() => {
    return Array.from(selectedSettlements).reduce((total, id) => {
      const item = filteredSettlementHistory.find(item => item.id === id);
      return total + (item ? item.commission : 0);
    }, 0);
  }, [selectedSettlements, filteredSettlementHistory]);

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

  // 체크박스 토글
  const toggleSettlement = (id) => {
    const newSelected = new Set(selectedSettlements);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedSettlements(newSelected);
  };

  // 전체 선택/해제
  const toggleAllSettlements = () => {
    if (selectedSettlements.size === unsettledItems.length) {
      setSelectedSettlements(new Set());
    } else {
      setSelectedSettlements(new Set(unsettledItems.map(item => item.id)));
    }
  };

  // 정산받기 버튼 클릭
  const handleSettlement = () => {
    if (selectedSettlements.size === 0) {
      Alert.alert('알림', '정산받을 항목을 선택해주세요.');
      return;
    }

    const totalAmount = selectedTotalAmount;
    Alert.alert(
      '정산 요청',
      `선택한 ${selectedSettlements.size}개 항목을 정산받으시겠습니까?\n총 정산 금액: ${formatAmount(totalAmount)}원`,
      [
        { text: '취소', style: 'cancel' },
        { 
          text: '정산받기', 
          onPress: () => {
            // 정산 처리 로직 (실제로는 API 호출)
            Alert.alert('정산 완료', '정산 요청이 완료되었습니다.\n영업일 기준 2-3일 내에 입금됩니다.');
            setSelectedSettlements(new Set());
          }
        }
      ]
    );
  };

  // 선택된 항목이 있을 때 하단으로 스크롤
  useEffect(() => {
    if (selectedSettlements.size > 0 && scrollViewRef.current) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [selectedSettlements]);

  const handleSearch = () => {
    console.log('정산내역 화면 검색');
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const formatAmount = (amount) => {
    return amount.toLocaleString('ko-KR');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case '정산완료':
        return '#4CAF50';
      case '미정산':
        return '#FF9800';
      default:
        return '#8B9DC3';
    }
  };

  const renderSettlementItem = (item) => (
    <View key={item.id} style={styles.settlementItem}>
      <View style={styles.settlementHeader}>
        <View style={styles.settlementInfo}>
          <Text style={styles.settlementDate}>{item.date}</Text>
          <Text style={styles.settlementTime}>{item.time}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      
      <View style={styles.settlementContent}>
        <View style={styles.serviceInfo}>
          <Text style={styles.customerName}>{item.customerName}</Text>
          <Text style={styles.serviceType}>{item.service}</Text>
          <Text style={styles.paymentMethod}>{item.paymentMethod}</Text>
        </View>
        <View style={styles.amountInfo}>
          <Text style={styles.totalAmount}>총 {formatAmount(item.amount)}원</Text>
          <Text style={styles.commissionAmount}>정산 {formatAmount(item.commission)}원</Text>
        </View>
      </View>

      {/* 미정산 항목에만 체크박스 표시 */}
      {item.status === '미정산' && (
        <TouchableOpacity 
          style={styles.checkboxContainer}
          onPress={() => toggleSettlement(item.id)}
        >
          <View style={[
            styles.checkbox, 
            selectedSettlements.has(item.id) && styles.checkboxSelected
          ]}>
            {selectedSettlements.has(item.id) && (
              <Text style={styles.checkmark}>✓</Text>
            )}
          </View>
          <Text style={styles.checkboxLabel}>정산받기</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <DancheongHeader onSearchPress={handleSearch} />
      
      <ScrollView 
        ref={scrollViewRef}
        style={styles.content} 
        showsVerticalScrollIndicator={false}
      >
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
            <Text style={styles.statValue}>{filteredSettlementHistory.length}</Text>
            <Text style={styles.statLabel}>이번 달 상담 건수</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {formatAmount(filteredSettlementHistory.reduce((sum, item) => sum + item.commission, 0))}원
            </Text>
            <Text style={styles.statLabel}>이번 달 정산 금액</Text>
          </View>
        </View>

        {/* 전체 선택 섹션 */}
        {unsettledItems.length > 0 && (
          <View style={styles.selectAllSection}>
            <TouchableOpacity 
              style={styles.selectAllButton}
              onPress={toggleAllSettlements}
            >
              <View style={[
                styles.checkbox, 
                selectedSettlements.size === unsettledItems.length && styles.checkboxSelected
              ]}>
                {selectedSettlements.size === unsettledItems.length && (
                  <Text style={styles.checkmark}>✓</Text>
                )}
              </View>
              <Text style={styles.selectAllText}>
                전체 선택 ({selectedSettlements.size}/{unsettledItems.length})
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* 정산내역 리스트 */}
        <View style={styles.settlementList}>
          {filteredSettlementHistory.length > 0 ? (
            filteredSettlementHistory.map(renderSettlementItem)
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>이번 달 정산내역이 없습니다</Text>
            </View>
          )}
        </View>

        {/* 정산받기 버튼 */}
        {selectedSettlements.size > 0 && (
          <View style={styles.settlementButtonContainer}>
            <TouchableOpacity 
              style={styles.settlementButton}
              onPress={handleSettlement}
            >
              <Text style={styles.settlementButtonText}>
                정산받기 ({selectedSettlements.size}개) - {formatAmount(selectedTotalAmount)}원
              </Text>
            </TouchableOpacity>
          </View>
        )}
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
  selectAllSection: {
    marginBottom: 16,
  },
  selectAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  selectAllText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3561',
    marginLeft: 12,
  },
  settlementList: {
    marginBottom: 20,
  },
  settlementItem: {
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
  settlementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  settlementInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settlementDate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3561',
    marginRight: 8,
  },
  settlementTime: {
    fontSize: 14,
    color: '#8B9DC3',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  settlementContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  serviceInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3561',
    marginBottom: 4,
  },
  serviceType: {
    fontSize: 14,
    color: '#8B9DC3',
    marginBottom: 2,
  },
  paymentMethod: {
    fontSize: 12,
    color: '#8B9DC3',
  },
  amountInfo: {
    alignItems: 'flex-end',
  },
  totalAmount: {
    fontSize: 14,
    color: '#8B9DC3',
    marginBottom: 2,
  },
  commissionAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3561',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#8B9DC3',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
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
    fontSize: 14,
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
  settlementButtonContainer: {
    paddingVertical: 20,
    paddingBottom: 40,
  },
  settlementButton: {
    backgroundColor: '#2D3561',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  settlementButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default SettlementHistoryScreen;
