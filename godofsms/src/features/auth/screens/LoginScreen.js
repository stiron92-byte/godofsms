import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Modal,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { DancheongHeader } from '../../../shared';
import { useNavigation } from '@react-navigation/native';
import { authService } from '../../../services/authService';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * LoginScreen 컴포넌트
 * 
 * 로그인 화면입니다.
 * 사용자 인증을 처리합니다.
 */
const LoginScreen = () => {
  // 모든 hooks를 컴포넌트 최상단에 배치
  const navigation = useNavigation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSignUpMode, setIsSignUpMode] = useState(false);
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [birthDate, setBirthDate] = useState(null); // Date 객체로 변경
  const [gender, setGender] = useState('');
  const [birthTime, setBirthTime] = useState(''); // HH:MM
  const [userType, setUserType] = useState('customer');
  const [showDatePicker, setShowDatePicker] = useState(false);

  const handleSearch = useCallback(() => {
    console.log('로그인 화면 검색');
    // TODO: 검색 기능 구현
  }, []);

  // 전화번호 포맷팅 함수
  const formatPhoneNumber = useCallback((text) => {
    // 숫자만 추출
    const numbers = text.replace(/[^0-9]/g, '');
    
    // 010으로 시작하지 않으면 010 추가
    let formatted = numbers;
    if (numbers.length > 0 && !numbers.startsWith('010')) {
      formatted = '010' + numbers;
    }
    
    // 길이 제한 (11자리)
    if (formatted.length > 11) {
      formatted = formatted.substring(0, 11);
    }
    
    // 포맷팅: 010-1234-5678
    if (formatted.length >= 7) {
      return `${formatted.substring(0, 3)}-${formatted.substring(3, 7)}-${formatted.substring(7)}`;
    } else if (formatted.length >= 3) {
      return `${formatted.substring(0, 3)}-${formatted.substring(3)}`;
    }
    
    return formatted;
  }, []);

  const handlePhoneNumberChange = useCallback((text) => {
    const formatted = formatPhoneNumber(text);
    setPhoneNumber(formatted);
  }, [formatPhoneNumber]);

  // 태어난 시 포맷팅 함수 (숫자만 입력받아 HH:MM 형식으로 변환)
  const formatBirthTime = useCallback((text) => {
    // 숫자만 추출
    const numbers = text.replace(/[^0-9]/g, '');
    
    // 4자리 이상이면 4자리까지만
    if (numbers.length > 4) {
      return `${numbers.substring(0, 2)}:${numbers.substring(2, 4)}`;
    }
    
    // 2자리 이상이면 HH:MM 형식으로
    if (numbers.length >= 2) {
      return `${numbers.substring(0, 2)}:${numbers.substring(2)}`;
    }
    
    // 2자리 미만이면 그대로 반환
    return numbers;
  }, []);

  const handleBirthTimeChange = useCallback((text) => {
    const formatted = formatBirthTime(text);
    setBirthTime(formatted);
  }, [formatBirthTime]);

  // 생년월일 선택 함수 (달력으로 변경)
  const handleBirthDateSelect = useCallback(() => {
    setShowDatePicker(true);
  }, []);

  const handleDateChange = useCallback((event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setBirthDate(selectedDate);
    }
  }, []);

  const handleLogin = useCallback(async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('입력 오류', '이메일과 비밀번호를 입력해주세요.');
      return;
    }

    setIsLoading(true);

    try {
      const result = await authService.login({
        email: email.trim(),
        password: password.trim()
      });

      if (result.success) {
        // 로그인 성공
        Alert.alert('로그인 성공', `${result.user.user_type === 'customer' ? '고객' : '무당선생님'}으로 로그인되었습니다.`, [
          {
            text: '확인',
            onPress: () => {
              // 전역 상태에 사용자 정보 저장
              global.userInfo = {
                id: result.user.id,
                email: result.user.email,
                name: result.user.name,
                role: result.user.user_type,
                isLoggedIn: true,
              };
              
              // 마이페이지로 돌아가기
              navigation.goBack();
            }
          }
        ]);
      }
    } catch (error) {
      Alert.alert('로그인 실패', error.message);
    } finally {
      setIsLoading(false);
    }
  }, [email, password, navigation]);

  const handleSignUp = useCallback(async () => {
    if (!email.trim() || !password.trim() || !name.trim()) {
      Alert.alert('입력 오류', '이메일, 비밀번호, 이름을 모두 입력해주세요.');
      return;
    }

    if (password.length < 8) {
      Alert.alert('입력 오류', '비밀번호는 8자 이상이어야 합니다.');
      return;
    }

    // 전화번호 형식 검증 (010-1234-5678)
    const phoneRegex = /^010-\d{4}-\d{4}$/;
    if (phoneNumber && !phoneRegex.test(phoneNumber.trim())) {
      Alert.alert('입력 오류', '전화번호 형식이 올바르지 않습니다. (010-1234-5678)');
      return;
    }

    // 태어난 시 형식 검증 (선택, HH:MM) - 정확히 HH:MM 형식 (예: 09:30, 23:59)
    const timeRegex = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;
    let birthTimeValue = null;
    if (birthTime && birthTime.trim().length > 0) {
      const trimmedTime = birthTime.trim();
      if (!timeRegex.test(trimmedTime)) {
        Alert.alert('입력 오류', '태어난 시는 HH:MM 형식으로 입력해주세요. 예) 09:30');
        return;
      }
      birthTimeValue = `${trimmedTime}:00`;
    }

    setIsLoading(true);

    try {
      const result = await authService.register({
        email: email.trim(),
        password: password.trim(),
        name: name.trim(),
        phone_number: phoneNumber.trim() || null,
        birth_date: birthDate ? birthDate.toISOString().split('T')[0] : null, // Date 객체를 문자열로 변환
        birth_time: birthTimeValue,
        gender: gender || null,
        user_type: userType
      });

      if (result.success) {
        Alert.alert('회원가입 성공', '회원가입이 완료되었습니다. 로그인해주세요.', [
          {
            text: '확인',
            onPress: () => {
              // 로그인 모드로 전환
              setIsSignUpMode(false);
              // 폼 초기화 (이메일과 비밀번호는 유지)
              setName('');
              setPhoneNumber('');
              setBirthDate(null);
              setGender('');
              setUserType('customer');
              setBirthTime('');
            }
          }
        ]);
      }
    } catch (error) {
      Alert.alert('회원가입 실패', error.message);
    } finally {
      setIsLoading(false);
    }
  }, [email, password, name, phoneNumber, birthDate, birthTime, gender, userType, navigation]);

  const toggleMode = useCallback(() => {
    setIsSignUpMode(!isSignUpMode);
    // 회원가입 모드로 전환할 때만 폼 초기화
    if (!isSignUpMode) {
      setName('');
      setPhoneNumber('');
      setBirthDate(null); // Date 객체로 초기화
      setBirthTime('');
      setGender('');
      setUserType('customer');
    }
  }, [isSignUpMode]);

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* 단청 헤더 */}
      <DancheongHeader onSearchPress={handleSearch} />
      
      <ScrollView style={styles.content}>
        {/* 이전 화면으로 돌아가기 */}
        <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
          <TouchableOpacity onPress={() => navigation.goBack()} activeOpacity={0.8} style={styles.backButton}>
            <Text style={styles.backButtonText}>← 이전으로</Text>
          </TouchableOpacity>
        </View>
        {/* 로그인/회원가입 폼 */}
        <View style={styles.loginContainer}>
          <Text style={styles.title}>{isSignUpMode ? '회원가입' : '로그인'}</Text>
          <Text style={styles.subtitle}>천신만신에 오신 것을 환영합니다</Text>

          {/* 이메일 입력 */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>이메일</Text>
            <TextInput
              style={styles.textInput}
              placeholder="이메일을 입력하세요"
              placeholderTextColor="#95A5A6"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
            />
          </View>

          {/* 비밀번호 입력 */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>비밀번호</Text>
            <TextInput
              style={styles.textInput}
              placeholder="비밀번호를 입력하세요"
              placeholderTextColor="#95A5A6"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          {/* 회원가입 모드일 때 이름 입력 */}
          {isSignUpMode && (
            <>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>이름</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="이름을 입력하세요"
                  placeholderTextColor="#95A5A6"
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                  autoCorrect={false}
                />
              </View>
              
              {/* 전화번호 입력 */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>전화번호 (선택)</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="010-1234-5678"
                  placeholderTextColor="#95A5A6"
                  value={phoneNumber}
                  onChangeText={handlePhoneNumberChange}
                  keyboardType="phone-pad"
                  autoCorrect={false}
                  maxLength={13}
                />
              </View>

              {/* 생년월일 선택 */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>생년월일 (선택)</Text>
                        <TouchableOpacity 
                          style={styles.datePickerButton}
                          onPress={handleBirthDateSelect}
                        >
                          <Text style={[styles.datePickerText, birthDate && styles.datePickerTextSelected]}>
                            {birthDate ? birthDate.toLocaleDateString('ko-KR') : 'YYYY-MM-DD'}
                          </Text>
                        </TouchableOpacity>
              </View>

              {/* 태어난 시 입력 */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>태어난 시 (선택, HH:MM)</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="예: 0930 또는 09:30"
                  placeholderTextColor="#95A5A6"
                  value={birthTime}
                  onChangeText={handleBirthTimeChange}
                  keyboardType="number-pad"
                  autoCorrect={false}
                  maxLength={5}
                />
              </View>

              {/* 성별 선택 */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>성별 (선택)</Text>
                <View style={styles.radioGroup}>
                  <TouchableOpacity 
                    style={styles.radioButton} 
                    onPress={() => setGender('M')}
                  >
                    <View style={styles.radioCircle}>
                      {gender === 'M' && <View style={styles.selectedRadioCircle} />}
                    </View>
                    <Text style={styles.radioLabel}>남성</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.radioButton} 
                    onPress={() => setGender('F')}
                  >
                    <View style={styles.radioCircle}>
                      {gender === 'F' && <View style={styles.selectedRadioCircle} />}
                    </View>
                    <Text style={styles.radioLabel}>여성</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>사용자 타입</Text>
                <View style={styles.radioGroup}>
                  <TouchableOpacity 
                    style={styles.radioButton} 
                    onPress={() => setUserType('customer')}
                  >
                    <View style={styles.radioCircle}>
                      {userType === 'customer' && <View style={styles.selectedRadioCircle} />}
                    </View>
                    <Text style={styles.radioLabel}>고객</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.radioButton} 
                    onPress={() => setUserType('shaman')}
                  >
                    <View style={styles.radioCircle}>
                      {userType === 'shaman' && <View style={styles.selectedRadioCircle} />}
                    </View>
                    <Text style={styles.radioLabel}>무당</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </>
          )}

          {/* 로그인/회원가입 버튼 */}
          <TouchableOpacity
            style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
            onPress={isSignUpMode ? handleSignUp : handleLogin}
            disabled={isLoading}
            activeOpacity={0.8}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.loginButtonText}>
                {isSignUpMode ? '회원가입' : '로그인'}
              </Text>
            )}
          </TouchableOpacity>

          {/* 모드 전환 버튼 */}
          <TouchableOpacity
            style={styles.toggleModeButton}
            onPress={toggleMode}
            activeOpacity={0.8}
          >
            <Text style={styles.toggleModeButtonText}>
              {isSignUpMode ? '이미 계정이 있으신가요? 로그인' : '계정이 없으신가요? 회원가입'}
            </Text>
          </TouchableOpacity>

          {/* 테스트 안내 */}
          <View style={styles.testAccountContainer}>
            <Text style={styles.testAccountTitle}>테스트 안내</Text>
            <Text style={styles.testAccountText}>
              실제 이메일로 회원가입하거나
            </Text>
            <Text style={styles.testAccountText}>
              기존 계정으로 로그인해주세요
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* 생년월일 달력 선택 */}
      {showDatePicker && (
        <DateTimePicker
          value={birthDate || new Date()}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleDateChange}
          maximumDate={new Date()}
          minimumDate={new Date(1900, 0, 1)}
          locale="ko-KR"
        />
      )}
    </KeyboardAvoidingView>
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
  loginContainer: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    marginTop: 32,
    padding: 32,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2D3561',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#7F8C8D',
    textAlign: 'center',
    marginBottom: 32,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  backButtonText: {
    color: '#2D3561',
    fontSize: 16,
    fontWeight: '600',
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3561',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#F5F7FA',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#2D3561',
    borderWidth: 1,
    borderColor: '#E8ECF4',
  },
  loginButton: {
    backgroundColor: '#2D3561',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  loginButtonDisabled: {
    backgroundColor: '#95A5A6',
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  toggleModeButton: {
    paddingVertical: 10,
    alignItems: 'center',
    marginBottom: 24,
  },
  toggleModeButtonText: {
    color: '#2D3561',
    fontSize: 14,
    fontWeight: '600',
  },
  testAccountContainer: {
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2D3561',
  },
  testAccountTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2D3561',
    marginBottom: 8,
  },
  testAccountText: {
    fontSize: 13,
    color: '#7F8C8D',
    marginBottom: 4
  },
  radioGroup: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E8ECF4',
    backgroundColor: '#F5F7FA',
  },
  radioCircle: {
    height: 20,
    width: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#2D3561',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  selectedRadioCircle: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#2D3561',
  },
  radioLabel: {
    fontSize: 16,
    color: '#2D3561',
  },
  // 생년월일 선택 버튼 스타일
  datePickerButton: {
    backgroundColor: '#F5F7FA',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#E8ECF4',
  },
  datePickerText: {
    fontSize: 16,
    color: '#95A5A6',
  },
  datePickerTextSelected: {
    color: '#2D3561',
  },
  // 모달 스타일
});

export default LoginScreen;