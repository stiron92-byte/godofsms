import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, ActivityIndicator, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { DancheongHeader } from '../../../shared';
import { teachersService } from '../../../services/teachersService';

const MyTeachersScreen = () => {
  const navigation = useNavigation();
  const [isLoading, setIsLoading] = useState(true);
  const [teachers, setTeachers] = useState([]);

  const loadFavorites = async () => {
    setIsLoading(true);
    try {
      const [remote, local] = await Promise.all([
        teachersService.getMyFavorites(),
        teachersService.getLocalFavorites(),
      ]);
      const remoteList = remote?.success ? (remote.teachers || []) : [];
      const localList = Array.isArray(local) ? local : [];
      // merge unique by id, prefer remote fields but fill from local
      const map = new Map();
      localList.forEach((t) => map.set(t.id, t));
      remoteList.forEach((t) => map.set(t.id, { ...map.get(t.id), ...t }));
      setTeachers(Array.from(map.values()));

      if (remote?.code === 401) {
        Alert.alert('로그인 필요', '나의 선생님을 보려면 로그인해주세요.', [
          { text: '확인', onPress: () => navigation.navigate('Login') },
        ]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const unsub = navigation.addListener('focus', loadFavorites);
    return unsub;
  }, [navigation]);

  const renderTeacher = (t) => {
    const rating = typeof t.rating === 'number' ? t.rating : 0;
    const reviewCount = t.review_count || 0;
    const pricePerMinute = t.price_per_minute || 0;
    const price30m = pricePerMinute > 0 ? pricePerMinute * 30 : 0;
    return (
      <View key={t.id} style={styles.card}>
        <View style={styles.cardHeader}>
          <Image source={t.profile_image ? { uri: t.profile_image } : { uri: 'https://i.pravatar.cc/150?img=1' }} style={styles.avatar} />
          <View style={styles.headerInfo}>
            <Text style={styles.name}>{t.name || '선생님'}</Text>
            <Text style={styles.location}>서울 강남구</Text>
            <View style={styles.ratingRow}>
              <Text style={styles.star}>⭐</Text>
              <Text style={styles.ratingText}>{rating.toFixed(1)} </Text>
              <Text style={styles.ratingCount}>({reviewCount})</Text>
            </View>
          </View>
          <Text style={styles.starMark}>⭐</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.bodyRow}>
          <Text style={styles.bodyLabel}>🔮 전문분야</Text>
          <Text style={styles.bodyValue}>{t.specialties?.join(', ') || '-'}</Text>
        </View>
        <View style={styles.bodyRow}>
          <Text style={styles.bodyLabel}>📞 상담방식</Text>
          <View style={styles.badges}>
            <Text style={styles.badge}>전화상담</Text>
            <Text style={styles.badge}>채팅상담</Text>
          </View>
        </View>
        <View style={styles.bodyRow}>
          <Text style={styles.bodyLabel}>💰 상담료</Text>
          <View style={styles.priceRow}>
            {!!price30m && <Text style={styles.discountBadge}>30%</Text>}
            <Text style={styles.priceText}>{price30m ? `${price30m.toLocaleString('ko-KR')}원` : '-'}</Text>
          </View>
        </View>

        <View style={styles.statsBar}>
          <View style={styles.statsCell}>
            <Text style={styles.statsLabel}>총 상담</Text>
            <Text style={styles.statsValue}>{reviewCount || 0}회</Text>
          </View>
          <View style={styles.statsDivider} />
          <View style={styles.statsCell}>
            <Text style={styles.statsLabel}>최근 상담</Text>
            <Text style={styles.statsValue}>-</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.cta} activeOpacity={0.8} onPress={() => navigation.navigate('Fortune', { initialTab: 'jumsa' })}>
          <Text style={styles.ctaText}>상담하기</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <DancheongHeader onSearchPress={() => {}} />
      <ScrollView style={styles.content}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
          <Text style={styles.backText}>← 뒤로</Text>
        </TouchableOpacity>
        <Text style={styles.title}>나의 선생님</Text>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>즐겨찾기한 선생님 {teachers.length}명</Text>
          <Text style={styles.summarySub}>언제든 빠르게 상담을 신청할 수 있어요</Text>
        </View>
        {isLoading ? (
          <ActivityIndicator size="large" color="#2D3561" style={{ marginTop: 24 }} />
        ) : teachers.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>즐겨찾기한 선생님이 없습니다.</Text>
          </View>
        ) : (
          teachers.map(renderTeacher)
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  content: { padding: 16 },
  back: { marginBottom: 8 },
  backText: { color: '#2D3561', fontSize: 16, fontWeight: '500' },
  title: { fontSize: 20, color: '#2D3561', fontWeight: '700', marginBottom: 12, alignSelf: 'center' },
  empty: { paddingVertical: 40, alignItems: 'center' },
  emptyText: { color: '#8B9DC3' },
  summaryCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 3 },
  summaryTitle: { fontSize: 18, color: '#2D3561', fontWeight: '700' },
  summarySub: { fontSize: 13, color: '#8B9DC3', marginTop: 6 },

  card: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 3 },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#F5F7FA' },
  headerInfo: { marginLeft: 12, flex: 1 },
  name: { fontSize: 18, color: '#2D3561', fontWeight: '700' },
  location: { fontSize: 13, color: '#8B9DC3', marginTop: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  star: { fontSize: 16 },
  ratingText: { fontSize: 14, color: '#2D3561', fontWeight: '700' },
  ratingCount: { fontSize: 13, color: '#8B9DC3' },
  starMark: { fontSize: 22, color: '#F5A623' },
  divider: { height: 1, backgroundColor: '#EFF2F7', marginVertical: 12 },
  bodyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  bodyLabel: { fontSize: 14, color: '#7F8C8D', fontWeight: '600' },
  bodyValue: { fontSize: 15, color: '#2D3561', fontWeight: '700' },
  badges: { flexDirection: 'row', gap: 8 },
  badge: { backgroundColor: '#EFF3F8', color: '#2D3561', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, overflow: 'hidden', fontSize: 12, fontWeight: '700' },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  discountBadge: { backgroundColor: '#FF8A3D', color: '#FFFFFF', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, overflow: 'hidden', fontSize: 12, fontWeight: '700' },
  priceText: { fontSize: 18, color: '#2D3561', fontWeight: '800' },
  statsBar: { backgroundColor: '#F7F9FB', borderRadius: 12, flexDirection: 'row', alignItems: 'center', paddingVertical: 12, marginTop: 6 },
  statsCell: { flex: 1, alignItems: 'center' },
  statsLabel: { fontSize: 12, color: '#8B9DC3' },
  statsValue: { fontSize: 16, color: '#2D3561', fontWeight: '800', marginTop: 4 },
  statsDivider: { width: 1, height: 28, backgroundColor: '#E8ECF4' },
  cta: { backgroundColor: '#6B73FF', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 12 },
  ctaText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
});

export default MyTeachersScreen;


