import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { DancheongHeader } from '../../../shared';

const SupportScreen = () => {
  const navigation = useNavigation();
  const openTel = () => Linking.openURL('tel:15881234').catch(() => {});
  const openKakao = () => Linking.openURL('https://pf.kakao.com').catch(() => {});
  const openMail = () => Linking.openURL('mailto:support@cheonsinmansin.com').catch(() => {});

  return (
    <View style={styles.container}>
      <DancheongHeader onSearchPress={() => {}} />
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
          <Text style={styles.backText}>← 뒤로</Text>
        </TouchableOpacity>
        <Text style={styles.screenTitle}>고객센터</Text>

        {/* 운영 시간 카드 */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.iconCircle}><Text style={styles.iconText}>🕒</Text></View>
            <Text style={styles.cardTitle}>운영 시간</Text>
          </View>
          <View style={styles.rowBetween}>
            <Text style={styles.muted}>평일</Text>
            <Text style={styles.strong}>09:00 - 18:00</Text>
          </View>
          <View style={styles.rowBetween}>
            <Text style={styles.muted}>주말/공휴일</Text>
            <Text style={styles.strong}>휴무</Text>
          </View>
          <Text style={styles.notice}>* 점심시간 12:00 - 13:00은 상담이 어려울 수 있습니다.</Text>
        </View>

        {/* 빠른 상담 카드 */}
        <View style={styles.sectionTitleWrap}><Text style={styles.sectionTitle}>빠른 상담</Text></View>

        <View style={styles.linkCard}>
          <TouchableOpacity style={styles.linkRow} activeOpacity={0.7} onPress={openTel}>
            <View style={styles.iconCircle}><Text style={styles.iconText}>📞</Text></View>
            <View style={styles.linkInfo}>
              <Text style={styles.linkTitle}>전화 상담</Text>
              <Text style={styles.linkSub}>1588-1234</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.linkRow} activeOpacity={0.7} onPress={openKakao}>
            <View style={styles.iconCircle}><Text style={styles.iconText}>💬</Text></View>
            <View style={styles.linkInfo}>
              <Text style={styles.linkTitle}>카카오톡 상담</Text>
              <Text style={styles.linkSub}>채팅으로 빠르게 문의하기</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.linkRow} activeOpacity={0.7} onPress={openMail}>
            <View style={styles.iconCircle}><Text style={styles.iconText}>✉️</Text></View>
            <View style={styles.linkInfo}>
              <Text style={styles.linkTitle}>이메일 문의</Text>
              <Text style={styles.linkSub}>support@cheonsinmansin.com</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  content: { padding: 16 },
  back: { marginBottom: 8 },
  backText: { color: '#2D3561', fontSize: 16, fontWeight: '500' },
  screenTitle: { fontSize: 20, color: '#2D3561', fontWeight: '700', marginBottom: 12, alignSelf: 'center' },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeaderRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  iconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#EFF3F8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  iconText: { fontSize: 16 },
  cardTitle: { fontSize: 18, color: '#2D3561', fontWeight: '700' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  muted: { color: '#7F8C8D', fontSize: 14, fontWeight: '600' },
  strong: { color: '#2D3561', fontSize: 16, fontWeight: '700' },
  notice: { color: '#8B9DC3', fontSize: 12, marginTop: 10 },

  sectionTitleWrap: { marginTop: 8, marginBottom: 8 },
  sectionTitle: { fontSize: 18, color: '#2D3561', fontWeight: '700' },

  linkCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F2F5',
  },
  linkInfo: { marginLeft: 12, flex: 1 },
  linkTitle: { fontSize: 16, color: '#2D3561', fontWeight: '700' },
  linkSub: { fontSize: 14, color: '#8B9DC3', marginTop: 4 },
  chevron: { color: '#C0C8D2', fontSize: 22, fontWeight: '700' },
});

export default SupportScreen;


