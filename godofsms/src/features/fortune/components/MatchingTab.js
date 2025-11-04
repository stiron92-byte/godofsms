import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';

/**
 * MatchingTab 컴포넌트
 * 
 * 궁합소개팅 탭의 컨텐츠를 표시하는 컴포넌트입니다.
 */
const MatchingTab = () => {
  const handleApply = () => {
    console.log('궁합 소개팅 신청');
    // TODO: 신청 화면으로 이동
  };

  return (
    <ScrollView style={styles.matchingContent} showsVerticalScrollIndicator={false}>
      {/* 메인 타이틀 */}
      <View style={styles.matchingHeader}>
        <Text style={styles.matchingEmoji}>👩‍❤️‍👨</Text>
        <Text style={styles.matchingTitle}>궁합 소개팅</Text>
        <Text style={styles.matchingSubtitle}>
          현실적인 문제를 넘어, 운명으로 만나는{'\n'}
          진정한 인연을 찾아드립니다
        </Text>
      </View>

      {/* 소개 섹션 */}
      <View style={styles.matchingSection}>
        <Text style={styles.matchingSectionTitle}>✨ 궁합 소개팅이란?</Text>
        <Text style={styles.matchingSectionContent}>
          궁합소개팅 참여자 리스트 내에서 전문 무당 선생님들이 사주풀이를 진행하고, 
          궁합이 높게 나오는 남녀를 매칭해드리는 특별한 소개팅입니다.
        </Text>
      </View>

      {/* 특징 섹션 */}
      <View style={styles.matchingSection}>
        <Text style={styles.matchingSectionTitle}>🔮 3가지 핵심 특징</Text>
        
        <View style={styles.featureCard}>
          <View style={styles.featureNumber}>
            <Text style={styles.featureNumberText}>1</Text>
          </View>
          <View style={styles.featureContent}>
            <Text style={styles.featureCardTitle}>2명 이상의 교차검증</Text>
            <Text style={styles.featureCardDesc}>
              여러 무당 선생님들의 교차검증을 통해{'\n'}
              더욱 정확한 궁합 분석을 제공합니다
            </Text>
          </View>
        </View>

        <View style={styles.featureCard}>
          <View style={styles.featureNumber}>
            <Text style={styles.featureNumberText}>2</Text>
          </View>
          <View style={styles.featureContent}>
            <Text style={styles.featureCardTitle}>사주 중심의 매칭</Text>
            <Text style={styles.featureCardDesc}>
              현실적인 조건은 잠깐 제쳐두고{'\n'}
              양쪽 모두에게 행복한 인연을 찾아드립니다
            </Text>
          </View>
        </View>

        <View style={styles.featureCard}>
          <View style={styles.featureNumber}>
            <Text style={styles.featureNumberText}>3</Text>
          </View>
          <View style={styles.featureContent}>
            <Text style={styles.featureCardTitle}>기수제 운영</Text>
            <Text style={styles.featureCardDesc}>
              무분별한 리스트 추가가 아닌 기수제를 도입하여{'\n'}
              최대한 커플이 성사되도록 관리합니다
            </Text>
          </View>
        </View>
      </View>

      {/* 프로세스 섹션 */}
      <View style={styles.matchingSection}>
        <Text style={styles.matchingSectionTitle}>💫 진행 과정</Text>
        
        <View style={styles.processStep}>
          <Text style={styles.processNumber}>STEP 1</Text>
          <Text style={styles.processTitle}>참여 신청</Text>
          <Text style={styles.processDesc}>
            기수별 모집 기간에 참여 신청서 작성
          </Text>
        </View>

        <View style={styles.processArrow}>
          <Text style={styles.processArrowText}>↓</Text>
        </View>

        <View style={styles.processStep}>
          <Text style={styles.processNumber}>STEP 2</Text>
          <Text style={styles.processTitle}>사주 분석</Text>
          <Text style={styles.processDesc}>
            2명 이상의 무당 선생님이 사주풀이 진행
          </Text>
        </View>

        <View style={styles.processArrow}>
          <Text style={styles.processArrowText}>↓</Text>
        </View>

        <View style={styles.processStep}>
          <Text style={styles.processNumber}>STEP 3</Text>
          <Text style={styles.processTitle}>궁합 매칭</Text>
          <Text style={styles.processDesc}>
            궁합이 높은 남녀를 신중하게 매칭
          </Text>
        </View>

        <View style={styles.processArrow}>
          <Text style={styles.processArrowText}>↓</Text>
        </View>

        <View style={styles.processStep}>
          <Text style={styles.processNumber}>STEP 4</Text>
          <Text style={styles.processTitle}>소개팅 주선</Text>
          <Text style={styles.processDesc}>
            무당 선생님과 함께하는 운명적 만남
          </Text>
        </View>
      </View>

      {/* 신청 버튼 */}
      <View style={styles.matchingButtonContainer}>
        <TouchableOpacity style={styles.matchingButton} onPress={handleApply} activeOpacity={0.8}>
          <Text style={styles.matchingButtonText}>
            🎯 궁합 소개팅 참여 신청하기
          </Text>
        </TouchableOpacity>
        <Text style={styles.matchingButtonNote}>
          * 현재 모집 중인 기수 정보를 확인하세요
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  matchingContent: {
    flex: 1,
  },
  matchingHeader: {
    backgroundColor: '#2D3561',
    padding: 32,
    alignItems: 'center',
    marginBottom: 16,
  },
  matchingEmoji: {
    fontSize: 56,
    marginBottom: 12,
  },
  matchingTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  matchingSubtitle: {
    fontSize: 15,
    color: '#E8EBED',
    textAlign: 'center',
    lineHeight: 22,
  },
  matchingSection: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 24,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  matchingSectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3561',
    marginBottom: 16,
  },
  matchingSectionContent: {
    fontSize: 15,
    color: '#4A5568',
    lineHeight: 24,
  },
  featureCard: {
    flexDirection: 'row',
    backgroundColor: '#F5F7FA',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  featureNumber: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#2D3561',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  featureNumberText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  featureContent: {
    flex: 1,
  },
  featureCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3561',
    marginBottom: 4,
  },
  featureCardDesc: {
    fontSize: 14,
    color: '#7F8C8D',
    lineHeight: 20,
  },
  processStep: {
    backgroundColor: '#F5F7FA',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2D3561',
  },
  processNumber: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2D3561',
    marginBottom: 6,
  },
  processTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3561',
    marginBottom: 4,
  },
  processDesc: {
    fontSize: 14,
    color: '#7F8C8D',
    lineHeight: 20,
  },
  processArrow: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  processArrowText: {
    fontSize: 24,
    color: '#2D3561',
  },
  matchingButtonContainer: {
    paddingHorizontal: 16,
    paddingVertical: 24,
    alignItems: 'center',
  },
  matchingButton: {
    backgroundColor: '#2D3561',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  matchingButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  matchingButtonNote: {
    fontSize: 12,
    color: '#95A5A6',
    marginTop: 12,
    textAlign: 'center',
  },
});

export default MatchingTab;

