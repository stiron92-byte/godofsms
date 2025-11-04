import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { DancheongHeader } from '../../../shared';
import { supportService } from '../../../services/supportService';

const InquiryScreen = () => {
  const navigation = useNavigation();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!global?.userInfo?.isLoggedIn) {
      Alert.alert('로그인 필요', '1:1 문의는 로그인 후 이용 가능합니다.', [{ text: '확인', onPress: () => navigation.navigate('Login') }]);
      return;
    }
    if (!title.trim() || !content.trim()) {
      Alert.alert('입력 필요', '제목과 문의 내용을 입력해주세요.');
      return;
    }
    setIsSubmitting(true);
    const res = await supportService.createInquiry({ title: title.trim(), content: content.trim() });
    setIsSubmitting(false);
    if (res.success) {
      Alert.alert('접수 완료', '영업일 기준 24시간 이내에 답변 드립니다.', [{ text: '확인', onPress: () => navigation.goBack() }]);
      return;
    }
    if (res.code === 401) {
      Alert.alert('로그인 필요', '다시 로그인 후 시도해주세요.', [{ text: '확인', onPress: () => navigation.navigate('Login') }]);
      return;
    }
    Alert.alert('실패', '문의 접수에 실패했습니다. 잠시 후 다시 시도해주세요.');
  };

  return (
    <View style={styles.container}>
      <DancheongHeader onSearchPress={() => {}} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView style={styles.content} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
            <Text style={styles.backText}>← 뒤로</Text>
          </TouchableOpacity>

          <View style={styles.card}>
            <Text style={styles.title}>1:1 문의</Text>
            <Text style={styles.subtitle}>문의사항을 남겨주시면 영업일 기준 24시간 이내에 답변 드립니다.</Text>

            <Text style={styles.label}>제목</Text>
            <TextInput
              style={styles.input}
              placeholder="문의 제목을 입력해주세요"
              placeholderTextColor="#C0C8D2"
              value={title}
              onChangeText={setTitle}
              maxLength={200}
            />

            <Text style={styles.label}>문의 내용</Text>
            <TextInput
              style={[styles.input, styles.textarea]}
              placeholder="문의 내용을 상세히 입력해주세요"
              placeholderTextColor="#C0C8D2"
              value={content}
              onChangeText={setContent}
              multiline
              textAlignVertical="top"
            />

            <TouchableOpacity style={[styles.submit, isSubmitting && styles.submitDisabled]} onPress={handleSubmit} disabled={isSubmitting}>
              <Text style={styles.submitText}>문의하기</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  content: { padding: 16 },
  back: { marginBottom: 8 },
  backText: { color: '#2D3561', fontSize: 16, fontWeight: '500' },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 3 },
  title: { fontSize: 20, color: '#2D3561', fontWeight: '800', marginBottom: 8 },
  subtitle: { fontSize: 14, color: '#8B9DC3', lineHeight: 20, marginBottom: 16 },
  label: { fontSize: 16, color: '#2D3561', fontWeight: '700', marginTop: 12, marginBottom: 8 },
  input: { backgroundColor: '#F7F9FB', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 14, borderWidth: 1, borderColor: '#E6ECF3', color: '#2D3561' },
  textarea: { height: 160 },
  submit: { backgroundColor: '#2D3561', paddingVertical: 16, borderRadius: 12, alignItems: 'center', marginTop: 20 },
  submitDisabled: { opacity: 0.6 },
  submitText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
});

export default InquiryScreen;


