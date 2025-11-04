import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { DancheongHeader } from '../../../shared';

const FAQScreen = () => {
  const navigation = useNavigation();
  const [selected, setSelected] = useState('all');
  const [openId, setOpenId] = useState(null);

  const categories = [
    { key: 'all', label: '전체' },
    { key: 'consult', label: '상담' },
    { key: 'payment', label: '결제' },
    { key: 'review', label: '리뷰' },
    { key: 'account', label: '계정' },
  ];

  const faqs = useMemo(() => ([
    { id: 1, cat: 'consult', q: '상담은 어떻게 예약하나요?', a: '점사 화면에서 선생님을 선택 후 예약하기를 진행하면 됩니다.' },
    { id: 2, cat: 'consult', q: '상담 시간은 어떻게 되나요?', a: '선택하신 시간대(예: 30분/60분)로 진행됩니다.' },
    { id: 3, cat: 'consult', q: '상담을 취소하고 싶어요', a: '상담내역 > 상세 화면에서 취소 요청을 하실 수 있습니다.' },
    { id: 4, cat: 'payment', q: '상담료는 언제 결제되나요?', a: '예약 확정 시 선결제되며 결제내역에서 확인 가능합니다.' },
    { id: 5, cat: 'payment', q: '환불은 어떻게 받나요?', a: '취소 사유 및 정책에 따라 결제수단으로 환불됩니다.' },
    { id: 6, cat: 'payment', q: '쿠폰은 어떻게 사용하나요?', a: '결제 단계에서 쿠폰 코드를 입력해 적용할 수 있습니다.' },
    { id: 7, cat: 'payment', q: '영수증 발급은 어떻게 하나요?', a: '마이페이지 > 결제내역에서 영수증을 확인/다운로드할 수 있습니다.' },
    { id: 8, cat: 'review', q: '후기는 어디서 작성하나요?', a: '상담내역 > 완료 탭에서 해당 상담을 선택해 작성할 수 있습니다.' },
    { id: 9, cat: 'account', q: '로그인 정보를 변경하려면?', a: '마이페이지 > 프로필 관리에서 비밀번호 등 정보를 수정할 수 있습니다.' },
  ]), []);

  const filtered = selected === 'all' ? faqs : faqs.filter(f => f.cat === selected);

  return (
    <View style={styles.container}>
      <DancheongHeader onSearchPress={() => {}} />
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
          <Text style={styles.backText}>← 뒤로</Text>
        </TouchableOpacity>

        <View style={styles.heroCard}>
          <Text style={styles.heroTitle}>자주 묻는 질문</Text>
          <Text style={styles.heroSub}>고객님들께서 자주 문의하시는 내용입니다.
원하는 답변을 찾지 못하셨다면 고객센터로 문의해주세요.</Text>
        </View>

        <View style={styles.chipsRow}>
          {categories.map(c => (
            <TouchableOpacity
              key={c.key}
              style={[styles.chip, selected === c.key && styles.chipActive]}
              onPress={() => setSelected(c.key)}
              activeOpacity={0.8}
            >
              <Text style={[styles.chipText, selected === c.key && styles.chipTextActive]}>{c.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {filtered.map(item => (
          <View key={item.id} style={styles.qaCard}>
            <TouchableOpacity style={styles.qaHeader} activeOpacity={0.7} onPress={() => setOpenId(openId === item.id ? null : item.id)}>
              <View style={styles.qIcon}><Text style={styles.qIconText}>Q</Text></View>
              <Text style={styles.qaTitle}>{item.q}</Text>
              <Text style={styles.chevron}>⌄</Text>
            </TouchableOpacity>
            {openId === item.id && (
              <View style={styles.qaBody}>
                <Text style={styles.answer}>{item.a}</Text>
              </View>
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  content: { padding: 16 },
  back: { marginBottom: 8 },
  backText: { color: '#2D3561', fontSize: 16, fontWeight: '500' },

  heroCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 3 },
  heroTitle: { fontSize: 20, color: '#2D3561', fontWeight: '800', marginBottom: 8 },
  heroSub: { fontSize: 14, color: '#8B9DC3', lineHeight: 20 },

  chipsRow: { flexDirection: 'row', gap: 10, paddingVertical: 8, marginBottom: 8 },
  chip: { backgroundColor: '#EFF3F8', paddingVertical: 8, paddingHorizontal: 14, borderRadius: 18 },
  chipActive: { backgroundColor: '#2D3561' },
  chipText: { color: '#2D3561', fontSize: 14, fontWeight: '700' },
  chipTextActive: { color: '#FFFFFF' },

  qaCard: { backgroundColor: '#FFFFFF', borderRadius: 16, marginBottom: 12, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 3 },
  qaHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 18 },
  qIcon: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#EFF3F8', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  qIconText: { color: '#2D3561', fontWeight: '900' },
  qaTitle: { flex: 1, fontSize: 16, color: '#2D3561', fontWeight: '800' },
  chevron: { color: '#C0C8D2', fontSize: 18, fontWeight: '900', transform: [{ translateY: -2 }] },
  qaBody: { borderTopWidth: 1, borderTopColor: '#F0F2F5', padding: 16, backgroundColor: '#FAFBFD' },
  answer: { fontSize: 14, color: '#4A5568', lineHeight: 20 },
});

export default FAQScreen;


