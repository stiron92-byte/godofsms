import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  Modal,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { useNavigation } from '@react-navigation/native';
import { DancheongHeader } from '../../../shared';
import { usersService } from '../../../services/usersService';

/**
 * ProfileEditScreen 컴포넌트
 *
 * 프로필 정보를 수정할 수 있는 화면입니다.
 */
const ProfileEditScreen = () => {
  const navigation = useNavigation();
  
  // 사용자 정보 상태 (실제 값 로드)
  const [userInfo, setUserInfo] = useState({
    name: '',
    email: '',
    phone: '',
    gender: '',
    birthDate: '',
    birthTime: '',
  });

  // 시간 선택을 위한 상태
  const [selectedHour, setSelectedHour] = useState(9);
  const [selectedMinute, setSelectedMinute] = useState(30);
  const [timePickerVisible, setTimePickerVisible] = useState(false);
  
  // 프로필 이미지 상태
  const [profileImage, setProfileImage] = useState(null);

  // 시간 옵션들 (24시간 형식)
  const hourOptions = Array.from({ length: 24 }, (_, i) => i);
  const minuteOptions = Array.from({ length: 60 }, (_, i) => i);


  const handleSearch = () => {
    console.log('프로필 수정 화면 검색');
  };

  const handleSave = async () => {
    // gender 변환: 남성/여성을 M/F로
    const genderCode = userInfo.gender === '남성' ? 'M' : (userInfo.gender === '여성' ? 'F' : null);
    const payload = {
      name: userInfo.name || undefined,
      profile_image_url: undefined,
      birth_date: userInfo.birthDate || undefined,
      birth_time: userInfo.birthTime ? `${userInfo.birthTime}:00` : undefined,
      gender: genderCode,
    };
    const res = await usersService.updateProfile(payload);
    if (res.success) {
      Alert.alert('저장 완료', '프로필 정보가 저장되었습니다.', [{ text: '확인', onPress: () => navigation.goBack() }]);
    } else {
      Alert.alert('실패', '프로필 저장에 실패했습니다.');
    }
  };

  const handleCancel = () => {
    Alert.alert(
      '수정 취소',
      '변경사항을 저장하지 않고 나가시겠습니까?',
      [
        {
          text: '계속 수정',
          style: 'cancel',
        },
        {
          text: '나가기',
          onPress: () => navigation.goBack(),
        },
      ]
    );
  };

  const updateUserInfo = (field, value) => {
    setUserInfo(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleTimeChange = (hour, minute) => {
    setSelectedHour(hour);
    setSelectedMinute(minute);
    const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
    updateUserInfo('birthTime', timeString);
  };

  const handleTimePickerOpen = () => {
    setTimePickerVisible(true);
  };

  const handleTimePickerClose = () => {
    setTimePickerVisible(false);
  };

  const handleTimeConfirm = () => {
    const timeString = `${selectedHour.toString().padStart(2, '0')}:${selectedMinute.toString().padStart(2, '0')}`;
    updateUserInfo('birthTime', timeString);
    setTimePickerVisible(false);
  };

  const handleChangeProfileImage = () => {
    const options = {
      mediaType: 'photo',
      quality: 0.8,
      maxWidth: 500,
      maxHeight: 500,
    };

    launchImageLibrary(options, (response) => {
      if (response.didCancel) {
        console.log('User cancelled image picker');
      } else if (response.error) {
        console.log('ImagePicker Error: ', response.error);
        Alert.alert('오류', '이미지를 불러오는 중 오류가 발생했습니다.');
      } else if (response.assets && response.assets[0]) {
        const imageUri = response.assets[0].uri;
        // 서버 업로드
        usersService.uploadProfileImage(imageUri).then((res) => {
          if (res.success) {
            setProfileImage(res.imageUrl || imageUri);
            // 전역에도 반영
            if (global.userInfo?.user) {
              global.userInfo.user.profile_image_url = res.imageUrl || imageUri;
            }
            Alert.alert('성공', '프로필 이미지가 변경되었습니다.');
          } else {
            Alert.alert('실패', '이미지 업로드에 실패했습니다.');
          }
        });
      }
    });
  };

  // 초기 로드: 프로필 불러오기
  useEffect(() => {
    const load = async () => {
      const res = await usersService.getProfile();
      if (res.success && res.user) {
        const u = res.user;
        setUserInfo({
          name: u.name || '',
          email: u.email || '',
          phone: u.phone_number || '',
          gender: u.gender === 'M' ? '남성' : (u.gender === 'F' ? '여성' : ''),
          birthDate: u.birth_date || '',
          birthTime: typeof u.birth_time === 'string' && u.birth_time.length >= 5 ? u.birth_time.slice(0,5) : '',
        });
        // 초기 시간 선택값 동기화
        const [h, m] = (typeof u.birth_time === 'string' && u.birth_time.length >= 5 ? u.birth_time.slice(0,5) : '09:00').split(':').map((n) => parseInt(n, 10));
        setSelectedHour(isNaN(h) ? 9 : h);
        setSelectedMinute(isNaN(m) ? 0 : m);
      }
    };
    load();
  }, []);


  return (
    <View style={styles.container}>
      <DancheongHeader onSearchPress={handleSearch} />
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* 프로필 이미지 섹션 */}
        <View style={styles.profileImageSection}>
          <Image
            source={profileImage ? { uri: profileImage } : { uri: 'https://i.pravatar.cc/150?img=1' }}
            style={styles.profileImage}
          />
          <TouchableOpacity style={styles.changeImageButton} onPress={handleChangeProfileImage}>
            <Text style={styles.changeImageText}>사진 변경</Text>
          </TouchableOpacity>
        </View>

        {/* 기본 정보 섹션 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>기본 정보</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>이름</Text>
            <TextInput
              style={styles.textInput}
              value={userInfo.name}
              onChangeText={(value) => updateUserInfo('name', value)}
              placeholder="이름을 입력하세요"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>이메일</Text>
            <TextInput
              style={[styles.textInput, styles.disabledInput]}
              value={userInfo.email}
              editable={false}
              placeholder=""
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>연락처</Text>
            <TextInput
              style={styles.textInput}
              value={userInfo.phone}
              onChangeText={(value) => updateUserInfo('phone', value)}
              placeholder="연락처를 입력하세요"
              keyboardType="phone-pad"
            />
          </View>
        </View>

        {/* 개인정보 섹션 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>개인정보</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>성별</Text>
            <View style={styles.genderButtons}>
              <TouchableOpacity
                style={[
                  styles.genderButton,
                  userInfo.gender === '남성' && styles.genderButtonActive
                ]}
                onPress={() => updateUserInfo('gender', '남성')}
              >
                <Text style={[
                  styles.genderButtonText,
                  userInfo.gender === '남성' && styles.genderButtonTextActive
                ]}>남성</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.genderButton,
                  userInfo.gender === '여성' && styles.genderButtonActive
                ]}
                onPress={() => updateUserInfo('gender', '여성')}
              >
                <Text style={[
                  styles.genderButtonText,
                  userInfo.gender === '여성' && styles.genderButtonTextActive
                ]}>여성</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>생년월일</Text>
            <TextInput
              style={styles.textInput}
              value={userInfo.birthDate}
              onChangeText={(value) => updateUserInfo('birthDate', value)}
              placeholder="YYYY.MM.DD"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>태어난 시</Text>
            <TouchableOpacity 
              style={styles.timeInputButton} 
              onPress={handleTimePickerOpen}
            >
              <Text style={styles.timeInputText}>
                {selectedHour.toString().padStart(2, '0')}:{selectedMinute.toString().padStart(2, '0')}
              </Text>
              <Text style={styles.timeInputArrow}>▼</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 무당 전용 정보 */}
        {global.userInfo?.role === 'shaman' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>선생님 정보</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>전문 분야</Text>
              <TextInput
                style={styles.textInput}
                value={userInfo.specialty}
                onChangeText={(value) => updateUserInfo('specialty', value)}
                placeholder="예: 사주, 타로, 궁합"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>경력</Text>
              <TextInput
                style={styles.textInput}
                value={userInfo.experience}
                onChangeText={(value) => updateUserInfo('experience', value)}
                placeholder="예: 15년"
              />
            </View>
          </View>
        )}

        {/* 하단 버튼들 */}
        <View style={styles.buttonSection}>
          <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
            <Text style={styles.cancelButtonText}>취소</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>저장</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* 시간 선택 모달 */}
      <Modal
        visible={timePickerVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={handleTimePickerClose}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.timePickerModal}>
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderLeft} />
              <Text style={styles.modalTitle}>시간 선택</Text>
              <TouchableOpacity onPress={handleTimePickerClose}>
                <Text style={styles.modalCloseButton}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.timePickerContent}>
              {/* 시/분 선택 */}
              <View style={styles.timeSelector}>
                <View style={styles.timeColumn}>
                  <Text style={styles.timeColumnTitle}>시</Text>
                  <ScrollView style={styles.timeScrollView} showsVerticalScrollIndicator={false}>
                    {hourOptions.map((hour) => (
                      <TouchableOpacity
                        key={hour}
                        style={[
                          styles.timeOption,
                          selectedHour === hour && styles.timeOptionSelected
                        ]}
                        onPress={() => setSelectedHour(hour)}
                      >
                        <Text style={[
                          styles.timeOptionText,
                          selectedHour === hour && styles.timeOptionTextSelected
                        ]}>
                          {hour.toString().padStart(2, '0')}시
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                <View style={styles.timeColumn}>
                  <Text style={styles.timeColumnTitle}>분</Text>
                  <ScrollView style={styles.timeScrollView} showsVerticalScrollIndicator={false}>
                    {minuteOptions.map((minute) => (
                      <TouchableOpacity
                        key={minute}
                        style={[
                          styles.timeOption,
                          selectedMinute === minute && styles.timeOptionSelected
                        ]}
                        onPress={() => setSelectedMinute(minute)}
                      >
                        <Text style={[
                          styles.timeOptionText,
                          selectedMinute === minute && styles.timeOptionTextSelected
                        ]}>
                          {minute.toString().padStart(2, '0')}분
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </View>
            </View>
            
            {/* 하단 확인 버튼 */}
            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.modalConfirmButton} onPress={handleTimeConfirm}>
                <Text style={styles.modalConfirmButtonText}>확인</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    paddingHorizontal: 16,
  },
  profileImageSection: {
    alignItems: 'center',
    paddingVertical: 30,
    backgroundColor: '#FFFFFF',
    marginTop: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 16,
  },
  changeImageButton: {
    backgroundColor: '#F5F7FA',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  changeImageText: {
    fontSize: 14,
    color: '#2D3561',
    fontWeight: '600',
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginTop: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3561',
    marginBottom: 20,
  },
  inputGroup: {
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
  disabledInput: {
    backgroundColor: '#F8F9FA',
    color: '#95A5A6',
  },
  genderButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  genderButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E8ECF4',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  genderButtonActive: {
    backgroundColor: '#2D3561',
    borderColor: '#2D3561',
  },
  genderButtonText: {
    fontSize: 16,
    color: '#7F8C8D',
    fontWeight: '600',
  },
  genderButtonTextActive: {
    color: '#FFFFFF',
  },
  buttonSection: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 30,
    paddingBottom: 50,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E8ECF4',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#7F8C8D',
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: '#2D3561',
  },
  saveButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  timeInputButton: {
    backgroundColor: '#F5F7FA',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E8ECF4',
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: 8,
  },
  timeInputText: {
    fontSize: 16,
    color: '#2D3561',
    fontWeight: '500',
  },
  timeInputArrow: {
    fontSize: 12,
    color: '#8B9DC3',
  },
  // 모달 스타일
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  timePickerModal: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E8ECF4',
  },
  modalHeaderLeft: {
    width: 24, // X 버튼과 균형을 맞추기 위한 공간
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3561',
  },
  modalCloseButton: {
    fontSize: 20,
    color: '#8B9DC3',
    fontWeight: '600',
  },
  modalFooter: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
    borderTopWidth: 1,
    borderTopColor: '#E8ECF4',
  },
  modalConfirmButton: {
    backgroundColor: '#2D3561',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  modalConfirmButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  timePickerContent: {
    padding: 20,
  },
  timeSelector: {
    flexDirection: 'row',
    gap: 20,
  },
  timeColumn: {
    flex: 1,
  },
  timeColumnTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3561',
    textAlign: 'center',
    marginBottom: 12,
  },
  timeScrollView: {
    maxHeight: 200,
  },
  timeOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderRadius: 8,
    marginBottom: 4,
  },
  timeOptionSelected: {
    backgroundColor: '#2D3561',
  },
  timeOptionText: {
    fontSize: 16,
    color: '#8B9DC3',
  },
  timeOptionTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});

export default ProfileEditScreen;
