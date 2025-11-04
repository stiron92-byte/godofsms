import React, { useState, useMemo, useEffect } from 'react';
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
import { paymentsService } from '../../../services/paymentsService';

/**
 * PaymentHistoryScreen 컴포넌트
 *
 * 결제내역을 확인할 수 있는 화면입니다.
 */
const PaymentHistoryScreen = () => {
  const navigation = useNavigation();

  // 현재 선택된 월 상태
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  const [paymentHistory, setPaymentHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const res = await paymentsService.list({ page: 1, limit: 100 });
      if (res.success) {
        const mapped = (res.payments || []).map((p) => {
          const created = new Date(p.created_at);
          const date = created.toISOString().slice(0,10);
          const time = created.toTimeString().slice(0,5);
          return {
            id: String(p.id),
            date,
            time,
            teacherName: p.teacher_name || '선생님',
            service: '상담 결제',
            amount: p.amount || 0,
            status: p.status === 'completed' ? '완료' : (p.status === 'cancelled' ? '환불' : '대기'),
            paymentMethod: p.payment_method === 'card' ? '카드' : (p.payment_method || ''),
          };
        });
        setPaymentHistory(mapped);
      } else {
        setPaymentHistory([]);
      }
      setLoading(false);
    };
    load();
  }, []);

  // 월별 필터링된 데이터
  const filteredPaymentHistory = useMemo(() => {
    return paymentHistory.filter(item => {
      const itemDate = new Date(item.date);
      const itemMonth = itemDate.getMonth() + 1;
      const itemYear = itemDate.getFullYear();
      return itemMonth === currentMonth && itemYear === currentYear;
    });
  }, [paymentHistory, currentMonth, currentYear]);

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

  const handleSearch = () => {
    console.log('결제내역 화면 검색');
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const formatAmount = (amount) => {
    return amount.toLocaleString('ko-KR');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case '완료':
        return '#4CAF50';
      case '환불':
        return '#F44336';
      case '대기':
        return '#FF9800';
      default:
        return '#8B9DC3';
    }
  };

  const renderPaymentItem = (item) => (
    <View key={item.id} style={styles.paymentItem}>
      <View style={styles.paymentHeader}>
        <View style={styles.paymentInfo}>
          <Text style={styles.paymentDate}>{item.date}</Text>
          <Text style={styles.paymentTime}>{item.time}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      
      <View style={styles.paymentContent}>
        <View style={styles.serviceInfo}>
          <Text style={styles.teacherName}>{item.teacherName}</Text>
          <Text style={styles.serviceType}>{item.service}</Text>
          <Text style={styles.paymentMethod}>{item.paymentMethod}</Text>
        </View>
        <Text style={styles.amount}>{formatAmount(item.amount)}원</Text>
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
            <Text style={styles.statValue}>{filteredPaymentHistory.length}</Text>
            <Text style={styles.statLabel}>이번 달 결제 건수</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {formatAmount(filteredPaymentHistory.reduce((sum, item) => sum + item.amount, 0))}원
            </Text>
            <Text style={styles.statLabel}>이번 달 결제 금액</Text>
          </View>
        </View>

        {/* 결제내역 리스트 */}
        <View style={styles.paymentList}>
          {loading ? (
            <View style={styles.emptyState}><Text style={styles.emptyText}>불러오는 중...</Text></View>
          ) : filteredPaymentHistory.length > 0 ? (
            filteredPaymentHistory.map(renderPaymentItem)
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>결제내역이 없습니다</Text>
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
  paymentList: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3561',
    marginBottom: 16,
  },
  paymentItem: {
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
  paymentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  paymentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentDate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3561',
    marginRight: 8,
  },
  paymentTime: {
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
  paymentContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  serviceInfo: {
    flex: 1,
  },
  teacherName: {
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
  amount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3561',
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

export default PaymentHistoryScreen;
