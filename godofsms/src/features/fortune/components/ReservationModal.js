import React, { useState, useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
} from 'react-native';
import { bookingService } from '../../../services/bookingService';

/**
 * ReservationModal 컴포넌트
 *
 * 예약 확정 모달 컴포넌트입니다.
 * 달력과 시간 선택을 통해 예약을 완료할 수 있습니다.
 * 
 * @param {boolean} visible - 모달 표시 여부
 * @param {Object} teacher - 선생님 정보 객체
 * @param {Object} consultationInfo - 상담 정보 (유형, 시간, 가격)
 * @param {Function} onClose - 모달 닫기 함수
 * @param {Function} onConfirm - 예약 확정 함수
 */
const ReservationModal = ({ visible, teacher, consultationInfo, onClose, onConfirm }) => {
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const scrollViewRef = useRef(null);
  const timeSectionRef = useRef(null);
  const [timeSectionY, setTimeSectionY] = useState(0);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [bookedIntervals, setBookedIntervals] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotsError, setSlotsError] = useState(null);

  // selectedDate가 변경되고 시간 섹션이 렌더링된 후 스크롤
  useEffect(() => {
    if (selectedDate && timeSectionY > 0) {
      setTimeout(() => {
        if (scrollViewRef.current) {
          scrollViewRef.current.scrollTo({ y: Math.max(timeSectionY - 12, 0), animated: true });
        }
      }, 100);
    }
  }, [selectedDate, timeSectionY]);

  if (!visible || !teacher || !consultationInfo) return null;

  // 현재 월의 달력 데이터 생성
  const generateCalendarData = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const calendar = [];
    
    // 이전 달의 빈 칸들
    for (let i = 0; i < startingDayOfWeek; i++) {
      calendar.push({ day: null, date: null, isCurrentMonth: false });
    }
    
    // 현재 달의 날짜들
    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(year, month, day);
      const isPast = dateObj < new Date().setHours(0, 0, 0, 0);
      const isReserved = isReservedDate(dateObj);
      
      calendar.push({
        day,
        date: dateObj,
        isCurrentMonth: true,
        isPast,
        isReserved,
        isSelected: selectedDate && dateObj.getTime() === selectedDate.getTime(),
      });
    }
    
    return calendar;
  };

  // 예약된 날짜인지 확인 (임시 데이터)
  const isReservedDate = (date) => {
    const reservedDates = [
      new Date(2024, 11, 21), // 12월 21일
      new Date(2024, 11, 23), // 12월 23일
      new Date(2024, 11, 25), // 12월 25일
    ];
    
    return reservedDates.some(reservedDate => 
      reservedDate.getTime() === date.getTime()
    );
  };

  // API 슬롯 사용, 없으면 운영시간 전체 생성
  const generateTimeOptions = () => {
    if (!selectedDate) return [];

    const toAmPm = (t) => {
      const [hh, mm] = t.split(':').map(Number);
      const labelH = hh > 12 ? hh - 12 : hh;
      const meridiem = hh >= 12 ? 'PM' : 'AM';
      return `${labelH}:${String(mm).padStart(2, '0')} ${meridiem}`;
    };

    if (availableSlots.length > 0) {
      return availableSlots.map((slot) => {
        const start = String(slot.start_time).slice(0, 5);
        const end = String(slot.end_time).slice(0, 5);
        const [h] = start.split(':').map(Number);
        let timeType = 'normal';
        if (h >= 9 && h < 12) timeType = 'morning';
        else if (h >= 12 && h < 18) timeType = 'afternoon';
        else if (h >= 18 && h < 22) timeType = 'evening';

        return {
          slotId: slot.slot_id,
          time: start,
          display: toAmPm(start),
          endTime: toAmPm(end),
          isReserved: false,
          isSelected: selectedSlot?.slot_id === slot.slot_id,
          timeType,
          raw: slot,
        };
      });
    }

    // Fallback: 운영시간 전체 생성 (9~22) + 상담시간 반영 + 예약/과거시간 필터
    const consultationDuration = consultationInfo.duration;
    let interval;
    if (consultationDuration <= 30) interval = 15;
    else if (consultationDuration <= 60) interval = 30;
    else interval = 60;

    const startHour = 9;
    const endHour = 22;
    const gen = [];
    const now = new Date();
    const isToday = selectedDate && (selectedDate.toDateString() === new Date().toDateString());
    for (let hour = startHour; hour < endHour; hour++) {
      for (let minute = 0; minute < 60; minute += interval) {
        const start = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
        const endDate = new Date(selectedDate);
        endDate.setHours(hour, minute + consultationDuration, 0, 0);
        if (endDate.getHours() > endHour) continue;
        const end = `${String(endDate.getHours()).padStart(2, '0')}:${String(endDate.getMinutes()).padStart(2, '0')}`;

        // 오늘의 과거시간 제거: 종료시각이 현재시각 이전/같으면 제외
        if (isToday) {
          const endForCheck = new Date(selectedDate);
          endForCheck.setHours(endDate.getHours(), endDate.getMinutes(), 0, 0);
          if (endForCheck <= now) continue;
        }

        // 해당 무당의 예약 구간과 겹치면 제외
        const [sH, sM] = start.split(':').map(Number);
        const [eH, eM] = end.split(':').map(Number);
        const startMinutes = sH * 60 + sM;
        const endMinutes = eH * 60 + eM;
        const overlaps = (s1, e1, s2, e2) => s1 < e2 && e1 > s2;
        let isBooked = false;
        for (const b of bookedIntervals) {
          const [bSH, bSM] = String(b.start_time).slice(0, 5).split(':').map(Number);
          const [bEH, bEM] = String(b.end_time).slice(0, 5).split(':').map(Number);
          const bStart = bSH * 60 + bSM;
          const bEnd = bEH * 60 + bEM;
          if (overlaps(startMinutes, endMinutes, bStart, bEnd)) {
            isBooked = true;
            break;
          }
        }
        if (isBooked) continue;

        let timeType = 'normal';
        if (hour >= 9 && hour < 12) timeType = 'morning';
        else if (hour >= 12 && hour < 18) timeType = 'afternoon';
        else if (hour >= 18 && hour < 22) timeType = 'evening';

        gen.push({
          slotId: undefined,
          time: start,
          display: toAmPm(start),
          endTime: toAmPm(end),
          isReserved: false,
          isSelected: selectedTime === start,
          timeType,
          raw: { start_time: start, end_time: end },
        });
      }
    }

    return gen;
  };

  // 예약된 시간과 쉬는 시간을 확인하는 함수
  const isReservedTime = (date, time) => {
    if (!date) return false;
    
    // 실제 예약 데이터 (시간과 상담 시간 포함)
    const reservations = [
      { 
        date: new Date(2024, 11, 21), 
        slots: [
          { startTime: '09:00', duration: 40 }, // 9:00-9:40 + 10분 쉬는시간 = 9:50부터 가능
          { startTime: '10:30', duration: 60 }, // 10:30-11:30 + 10분 쉬는시간 = 11:40부터 가능
          { startTime: '14:00', duration: 20 }, // 14:00-14:20 + 10분 쉬는시간 = 14:30부터 가능
        ]
      },
      { 
        date: new Date(2024, 11, 23), 
        slots: [
          { startTime: '11:00', duration: 40 }, // 11:00-11:40 + 10분 쉬는시간 = 11:50부터 가능
          { startTime: '15:30', duration: 60 }, // 15:30-16:30 + 10분 쉬는시간 = 16:40부터 가능
          { startTime: '19:00', duration: 20 }, // 19:00-19:20 + 10분 쉬는시간 = 19:30부터 가능
        ]
      },
    ];
    
    const reservationDate = reservations.find(r => 
      r.date.getTime() === date.getTime()
    );
    
    if (!reservationDate) return false;
    
    // 시간을 분으로 변환하는 함수
    const timeToMinutes = (timeStr) => {
      const [hours, minutes] = timeStr.split(':').map(Number);
      return hours * 60 + minutes;
    };
    
    // 분을 시간 문자열로 변환하는 함수
    const minutesToTime = (minutes) => {
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
    };
    
    const requestedTimeMinutes = timeToMinutes(time);
    
    // 각 예약 슬롯에 대해 충돌 확인
    for (const slot of reservationDate.slots) {
      const slotStartMinutes = timeToMinutes(slot.startTime);
      const slotEndMinutes = slotStartMinutes + slot.duration;
      const breakEndMinutes = slotEndMinutes + 10; // 10분 쉬는 시간
      
      // 요청한 시간이 예약 시간 + 쉬는 시간 내에 있는지 확인
      if (requestedTimeMinutes >= slotStartMinutes && requestedTimeMinutes < breakEndMinutes) {
        return true;
      }
      
      // 요청한 상담이 예약된 시간과 겹치는지 확인
      const consultationDuration = consultationInfo.duration;
      const requestedEndMinutes = requestedTimeMinutes + consultationDuration;
      
      if (requestedEndMinutes > slotStartMinutes && requestedTimeMinutes < slotEndMinutes) {
        return true;
      }
    }
    
    return false;
  };

  // 이전 달로 이동
  const goToPreviousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  // 다음 달로 이동
  const goToNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  // 날짜 선택 및 가능 슬롯 조회
  const handleDateSelect = async (date) => {
    if (date && !date.isPast && !date.isReserved) {
      setSelectedDate(date.date);
      setSelectedTime(null);
      setSelectedSlot(null);
      setLoadingSlots(true);
      setSlotsError(null);
      try {
        const y = date.date.getFullYear();
        const m = String(date.date.getMonth() + 1).padStart(2, '0');
        const d = String(date.date.getDate()).padStart(2, '0');
        const target = `${y}-${m}-${d}`;
        const { availableSlots: slots, bookedIntervals: booked } = await bookingService.getAvailableSlots({ shamanId: teacher.id, date: target });
        setAvailableSlots(slots);
        setBookedIntervals(booked);
      } catch (e) {
        setSlotsError('예약 가능 시간을 불러오지 못했습니다.');
        setAvailableSlots([]);
        setBookedIntervals([]);
      } finally {
        setLoadingSlots(false);
      }
    }
  };

  // 시간 선택
  const handleTimeSelect = (time) => {
    if (!time.isReserved) {
      setSelectedTime(time.time);
      setSelectedSlot(time.raw);
      // 시간 선택 후 예약 확정 버튼까지 스크롤
      setTimeout(() => {
        if (scrollViewRef.current) {
          scrollViewRef.current.scrollToEnd({ animated: true });
        }
      }, 100);
    }
  };

  // 예약 확정
  const handleConfirmReservation = () => {
    if (!selectedDate || !selectedTime) {
      Alert.alert('알림', '날짜와 시간을 모두 선택해주세요.');
      return;
    }

    setShowConfirmModal(true);
  };

  // 예약 최종 확정
  const handleFinalConfirm = async () => {
    if (!selectedDate || !selectedSlot) return;

    // 로그인 필요 체크
    const isLoggedIn = Boolean(global?.userInfo?.isLoggedIn);
    if (!isLoggedIn) {
      Alert.alert(
        '로그인이 필요합니다', 
        '세션이 만료되었거나 인증되지 않았습니다. 다시 로그인해주세요.',
        [
          {
            text: '확인',
            onPress: () => {
              // 모달 닫고 로그인 화면으로 이동
              setShowConfirmModal(false);
              onClose();
              // 네비게이션을 통해 로그인 화면으로 이동
              // navigation prop이 필요하므로 상위 컴포넌트에서 전달받아야 함
              if (typeof onConfirm === 'function') {
                onConfirm('login_required');
              }
            }
          }
        ]
      );
      return;
    }

    const y = selectedDate.getFullYear();
    const m = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const d = String(selectedDate.getDate()).padStart(2, '0');
    const dateStr = `${y}-${m}-${d}`;

    const mapType = (label) => {
      if (label === '전화상담') return 'call';
      if (label === '채팅상담') return 'chat';
      return 'chat';
    };

    const payload = {
      shamanId: teacher.id,
      slotId: selectedSlot.slot_id,
      date: dateStr,
      startTime: selectedSlot.start_time,
      endTime: selectedSlot.end_time,
      consultationType: mapType(consultationInfo.type),
      question: null,
      totalPrice: typeof selectedSlot?.price === 'number' ? selectedSlot.price : (typeof selectedSlot?.raw?.price === 'number' ? selectedSlot.raw.price : consultationInfo.price),
    };

    const result = await bookingService.createBooking(payload);
    if (!result.success) {
      if (result?.error?.code === 401) {
        Alert.alert('로그인이 필요합니다', '세션이 만료되었거나 인증되지 않았습니다. 다시 로그인해주세요.');
        return;
      }
      Alert.alert('예약 실패', '예약을 진행할 수 없습니다. 잠시 후 다시 시도해주세요.');
      return;
    }

    const reservationData = {
      teacher,
      consultationInfo,
      selectedDate,
      selectedDateISO: selectedDate ? selectedDate.toISOString() : null,
      selectedDateDisplay: selectedDate
        ? selectedDate.toLocaleDateString('ko-KR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            weekday: 'long',
          })
        : null,
      selectedTime,
      totalPrice: consultationInfo.price,
      bookingResponse: result.data,
    };

    setShowConfirmModal(false);
    setSelectedDate(null);
    setSelectedTime(null);
    setSelectedSlot(null);
    setCurrentMonth(new Date());

    onClose();
    onConfirm(reservationData);
  };

  // 예약 확정 모달 닫기
  const handleCancelConfirm = () => {
    setShowConfirmModal(false);
  };

  const calendarData = generateCalendarData(currentMonth);
  const timeOptions = generateTimeOptions();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {/* 헤더 */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>예약하기</Text>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            ref={scrollViewRef}
            style={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* 선생님 정보 */}
            <View style={styles.teacherInfo}>
              <Image
                source={ teacher?.profile_image ? { uri: teacher.profile_image } : require('../../../../assets/mainhoogi.png') }
                style={styles.teacherImage}
              />
              <View style={styles.teacherDetails}>
                <Text style={styles.teacherName}>{teacher.name}</Text>
                <Text style={styles.teacherLocation}>📍 {teacher.location || '온라인'}</Text>
                <Text style={styles.teacherSpecialty}>🔮 {Array.isArray(teacher?.specialties) ? teacher.specialties.join(', ') : (teacher?.specialty || '타로, 사주')}</Text>
              </View>
            </View>

            {/* 상담 정보 */}
            <View style={styles.consultationInfo}>
              <Text style={styles.sectionTitle}>상담 정보</Text>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>상담 유형:</Text>
                <Text style={styles.infoValue}>{consultationInfo.type}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>상담 시간:</Text>
                <Text style={styles.infoValue}>{consultationInfo.duration}분</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>총 금액:</Text>
                <Text style={styles.infoValue}>{consultationInfo.price.toLocaleString('ko-KR')}원</Text>
              </View>
            </View>

            {/* 달력 */}
            <View style={styles.calendarSection}>
              <Text style={styles.sectionTitle}>날짜 선택</Text>
              
              {/* 달력 헤더 */}
              <View style={styles.calendarHeader}>
                <TouchableOpacity onPress={goToPreviousMonth} style={styles.monthButton}>
                  <Text style={styles.monthButtonText}>‹</Text>
                </TouchableOpacity>
                <Text style={styles.monthYear}>
                  {currentMonth.getFullYear()}년 {currentMonth.getMonth() + 1}월
                </Text>
                <TouchableOpacity onPress={goToNextMonth} style={styles.monthButton}>
                  <Text style={styles.monthButtonText}>›</Text>
                </TouchableOpacity>
              </View>

              {/* 요일 헤더 */}
              <View style={styles.weekdayHeader}>
                {['일', '월', '화', '수', '목', '금', '토'].map((day, index) => (
                  <Text key={index} style={styles.weekdayText}>{day}</Text>
                ))}
              </View>

              {/* 달력 그리드 */}
              <View style={styles.calendarGrid}>
                {calendarData.map((day, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.calendarDay,
                      day.isSelected && styles.selectedDay,
                      day.isReserved && styles.reservedDay,
                      day.isPast && styles.pastDay,
                    ]}
                    onPress={() => handleDateSelect(day)}
                    disabled={!day.isCurrentMonth || day.isPast || day.isReserved}
                  >
                    <Text style={[
                      styles.dayText,
                      day.isSelected && styles.selectedDayText,
                      day.isReserved && styles.reservedDayText,
                      day.isPast && styles.pastDayText,
                    ]}>
                      {day.day}
                    </Text>
                    {day.isReserved && <View style={styles.reservedDot} />}
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* 시간 선택 */}
            {selectedDate && (
              <View
                ref={timeSectionRef}
                onLayout={(e) => setTimeSectionY(e.nativeEvent.layout.y)}
                style={styles.timeSection}
              >
                <Text style={styles.sectionTitle}>시간 선택</Text>
                <Text style={styles.timeSubtitle}>
                  {consultationInfo.duration}분 상담 가능한 시간을 선택해주세요
                </Text>
                <View style={styles.breakTimeInfo}>
                  <Text style={styles.breakTimeText}>
                    💤 선생님의 쉬는 시간(10분)이 고려되어 예약됩니다
                  </Text>
                </View>
                
                {/* 시간대별 그룹핑 */}
                <View style={styles.timeGroups}>
                  {/* 오전 시간 */}
                  <View style={styles.timeGroup}>
                    <Text style={styles.timeGroupTitle}>🌅 오전 (9:00 - 12:00)</Text>
                    <View style={styles.timeGrid}>
                      {timeOptions
                        .filter(time => time.timeType === 'morning')
                        .map((time, index) => (
                          <TouchableOpacity
                            key={index}
                            style={[
                              styles.timeOption,
                              time.isSelected && styles.selectedTimeOption,
                              time.isReserved && styles.reservedTimeOption,
                            ]}
                            onPress={() => handleTimeSelect(time)}
                            disabled={time.isReserved}
                          >
                            <Text style={[
                              styles.timeText,
                              time.isSelected && styles.selectedTimeText,
                              time.isReserved && styles.reservedTimeText,
                            ]}>
                              {time.display}
                            </Text>
                            <Text style={[
                              styles.endTimeText,
                              time.isSelected && styles.selectedEndTimeText,
                              time.isReserved && styles.reservedTimeText,
                            ]}>
                              ~{time.endTime}
                            </Text>
                          </TouchableOpacity>
                        ))}
                    </View>
                  </View>

                  {/* 오후 시간 */}
                  <View style={styles.timeGroup}>
                    <Text style={styles.timeGroupTitle}>☀️ 오후 (12:00 - 18:00)</Text>
                    <View style={styles.timeGrid}>
                      {timeOptions
                        .filter(time => time.timeType === 'afternoon')
                        .map((time, index) => (
                          <TouchableOpacity
                            key={index}
                            style={[
                              styles.timeOption,
                              time.isSelected && styles.selectedTimeOption,
                              time.isReserved && styles.reservedTimeOption,
                            ]}
                            onPress={() => handleTimeSelect(time)}
                            disabled={time.isReserved}
                          >
                            <Text style={[
                              styles.timeText,
                              time.isSelected && styles.selectedTimeText,
                              time.isReserved && styles.reservedTimeText,
                            ]}>
                              {time.display}
                            </Text>
                            <Text style={[
                              styles.endTimeText,
                              time.isSelected && styles.selectedEndTimeText,
                              time.isReserved && styles.reservedTimeText,
                            ]}>
                              ~{time.endTime}
                            </Text>
                          </TouchableOpacity>
                        ))}
                    </View>
                  </View>

                  {/* 저녁 시간 */}
                  <View style={styles.timeGroup}>
                    <Text style={styles.timeGroupTitle}>🌙 저녁 (18:00 - 22:00)</Text>
                    <View style={styles.timeGrid}>
                      {timeOptions
                        .filter(time => time.timeType === 'evening')
                        .map((time, index) => (
                          <TouchableOpacity
                            key={index}
                            style={[
                              styles.timeOption,
                              time.isSelected && styles.selectedTimeOption,
                              time.isReserved && styles.reservedTimeOption,
                            ]}
                            onPress={() => handleTimeSelect(time)}
                            disabled={time.isReserved}
                          >
                            <Text style={[
                              styles.timeText,
                              time.isSelected && styles.selectedTimeText,
                              time.isReserved && styles.reservedTimeText,
                            ]}>
                              {time.display}
                            </Text>
                            <Text style={[
                              styles.endTimeText,
                              time.isSelected && styles.selectedEndTimeText,
                              time.isReserved && styles.reservedTimeText,
                            ]}>
                              ~{time.endTime}
                            </Text>
                          </TouchableOpacity>
                        ))}
                    </View>
                  </View>
                </View>
              </View>
            )}

            {/* 예약 확정 버튼 */}
            {selectedDate && selectedTime && (
              <View style={styles.confirmSection}>
                <TouchableOpacity
                  style={styles.confirmButton}
                  onPress={handleConfirmReservation}
                  activeOpacity={0.8}
                >
                  <Text style={styles.confirmButtonText}>📅 예약 확정하기</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </View>
      </View>

      {/* 예약 확정 모달 */}
      <Modal
        visible={showConfirmModal}
        animationType="fade"
        transparent={true}
        onRequestClose={handleCancelConfirm}
      >
        <View style={styles.confirmModalOverlay}>
          <View style={styles.confirmModalContainer}>
            {/* 헤더 */}
            <View style={styles.confirmModalHeader}>
              <Text style={styles.confirmModalTitle}>예약 확인</Text>
              <TouchableOpacity onPress={handleCancelConfirm} style={styles.confirmCloseButton}>
                <Text style={styles.confirmCloseButtonText}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* 예약 정보 */}
            <View style={styles.confirmContent}>
              {/* 선생님 정보 */}
              <View style={styles.confirmTeacherInfo}>
                <Image source={ teacher?.profile_image ? { uri: teacher.profile_image } : require('../../../../assets/mainhoogi.png') } style={styles.confirmTeacherImage} />
                <View style={styles.confirmTeacherDetails}>
                  <Text style={styles.confirmTeacherName}>{teacher.name}</Text>
                  <Text style={styles.confirmTeacherLocation}>📍 {teacher.location || '온라인'}</Text>
                  <Text style={styles.confirmTeacherSpecialty}>🔮 {Array.isArray(teacher?.specialties) ? teacher.specialties.join(', ') : (teacher?.specialty || '타로, 사주')}</Text>
                </View>
              </View>

              {/* 예약 상세 정보 */}
              <View style={styles.confirmDetails}>
                <View style={styles.confirmDetailRow}>
                  <Text style={styles.confirmDetailLabel}>상담 유형</Text>
                  <Text style={styles.confirmDetailValue}>{consultationInfo.type}</Text>
                </View>
                <View style={styles.confirmDetailRow}>
                  <Text style={styles.confirmDetailLabel}>상담 시간</Text>
                  <Text style={styles.confirmDetailValue}>{consultationInfo.duration}분</Text>
                </View>
                <View style={styles.confirmDetailRow}>
                  <Text style={styles.confirmDetailLabel}>예약 날짜</Text>
                  <Text style={styles.confirmDetailValue}>
                    {selectedDate ? selectedDate.toLocaleDateString('ko-KR', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric',
                      weekday: 'long'
                    }) : '날짜를 선택해주세요'}
                  </Text>
                </View>
                <View style={styles.confirmDetailRow}>
                  <Text style={styles.confirmDetailLabel}>예약 시간</Text>
                  <Text style={styles.confirmDetailValue}>
                    {selectedTime ? (() => {
                      const [hours, minutes] = selectedTime.split(':').map(Number);
                      const endTime = new Date();
                      endTime.setHours(hours, minutes + consultationInfo.duration, 0, 0);
                      return `${selectedTime} - ${endTime.getHours().toString().padStart(2, '0')}:${endTime.getMinutes().toString().padStart(2, '0')}`;
                    })() : '시간을 선택해주세요'}
                  </Text>
                </View>
                {/* 방문상담일 때만 선생님 주소 표시 */}
                {consultationInfo.type === '방문상담' && (
                  <View style={styles.confirmDetailRow}>
                    <Text style={styles.confirmDetailLabel}>방문 주소</Text>
                    <Text style={styles.confirmDetailValue}>
                      📍 {teacher.location}
                    </Text>
                  </View>
                )}
                <View style={styles.confirmDetailRow}>
                  <Text style={styles.confirmDetailLabel}>총 금액</Text>
                  <Text style={styles.confirmDetailPrice}>
                    {consultationInfo.price.toLocaleString('ko-KR')}원
                  </Text>
                </View>
              </View>

              {/* 안내 메시지 */}
              <View style={styles.confirmNotice}>
                <Text style={styles.confirmNoticeText}>
                  💡 예약 확정 후에는 변경이 어려우니 신중히 확인해주세요
                </Text>
              </View>
            </View>

            {/* 버튼 영역 */}
            <View style={styles.confirmButtons}>
              <TouchableOpacity 
                style={styles.confirmCancelButton} 
                onPress={handleCancelConfirm}
                activeOpacity={0.8}
              >
                <Text style={styles.confirmCancelButtonText}>취소</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.confirmSubmitButton} 
                onPress={handleFinalConfirm}
                activeOpacity={0.8}
              >
                <Text style={styles.confirmSubmitButtonText}>예약 확정하기</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    minHeight: '60%',
  },
  scrollContent: {
    // ScrollView 내용에 맞게 크기 조정
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F7FA',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3561',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F5F7FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    color: '#7F8C8D',
    fontWeight: '600',
  },
  
  // 선생님 정보 스타일
  teacherInfo: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F7FA',
  },
  teacherImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 16,
  },
  teacherDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  teacherName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D3561',
    marginBottom: 4,
  },
  teacherLocation: {
    fontSize: 14,
    color: '#7F8C8D',
    marginBottom: 2,
  },
  teacherSpecialty: {
    fontSize: 14,
    color: '#7F8C8D',
  },

  // 상담 정보 스타일
  consultationInfo: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F7FA',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D3561',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: '#7F8C8D',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3561',
  },

  // 달력 스타일
  calendarSection: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F7FA',
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  monthButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F8F9FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthButtonText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2D3561',
  },
  monthYear: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3561',
  },
  weekdayHeader: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  weekdayText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
    color: '#7F8C8D',
    paddingVertical: 8,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calendarDay: {
    width: '14.28%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  dayText: {
    fontSize: 16,
    color: '#2D3561',
  },
  selectedDay: {
    backgroundColor: '#2D3561',
    borderRadius: 20,
  },
  selectedDayText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  reservedDay: {
    backgroundColor: '#FFE6E6',
  },
  reservedDayText: {
    color: '#E74C3C',
  },
  pastDay: {
    opacity: 0.3,
  },
  pastDayText: {
    color: '#BDC3C7',
  },
  reservedDot: {
    position: 'absolute',
    bottom: 4,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E74C3C',
  },

  // 시간 선택 스타일
  timeSection: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F7FA',
  },
  timeSubtitle: {
    fontSize: 14,
    color: '#7F8C8D',
    marginBottom: 12,
    textAlign: 'center',
  },
  breakTimeInfo: {
    backgroundColor: '#F0F8FF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#3498DB',
  },
  breakTimeText: {
    fontSize: 13,
    color: '#2C3E50',
    fontWeight: '500',
    textAlign: 'center',
  },
  timeGroups: {
    // 시간대별 그룹 컨테이너
  },
  timeGroup: {
    marginBottom: 24,
  },
  timeGroupTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D3561',
    marginBottom: 12,
    paddingLeft: 8,
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  timeOption: {
    width: '30%',
    paddingVertical: 14,
    paddingHorizontal: 8,
    marginBottom: 10,
    borderRadius: 12,
    backgroundColor: '#F8F9FF',
    borderWidth: 1.5,
    borderColor: '#E8ECF4',
    alignItems: 'center',
    minHeight: 60,
    justifyContent: 'center',
  },
  timeText: {
    fontSize: 15,
    color: '#2D3561',
    fontWeight: '600',
    marginBottom: 2,
  },
  endTimeText: {
    fontSize: 12,
    color: '#7F8C8D',
    fontWeight: '400',
  },
  selectedTimeOption: {
    backgroundColor: '#2D3561',
    borderColor: '#2D3561',
    shadowColor: '#2D3561',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  selectedTimeText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  selectedEndTimeText: {
    color: '#E8ECF4',
    fontWeight: '500',
  },
  reservedTimeOption: {
    backgroundColor: '#FFE6E6',
    borderColor: '#E74C3C',
    opacity: 0.6,
  },
  reservedTimeText: {
    color: '#E74C3C',
    textDecorationLine: 'line-through',
  },

  // 예약 확정 스타일
  confirmSection: {
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  confirmButton: {
    backgroundColor: '#2D3561',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  // 예약 확정 모달 스타일
  confirmModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  confirmModalContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    width: '100%',
    maxWidth: 400,
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  confirmModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  confirmModalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D3561',
  },
  confirmCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F5F7FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmCloseButtonText: {
    fontSize: 16,
    color: '#7F8C8D',
    fontWeight: '600',
  },
  confirmContent: {
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  confirmTeacherInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  confirmTeacherImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 16,
  },
  confirmTeacherDetails: {
    flex: 1,
  },
  confirmTeacherName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D3561',
    marginBottom: 4,
  },
  confirmTeacherLocation: {
    fontSize: 14,
    color: '#7F8C8D',
    marginBottom: 2,
  },
  confirmTeacherSpecialty: {
    fontSize: 14,
    color: '#7F8C8D',
  },
  confirmDetails: {
    marginBottom: 20,
  },
  confirmDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F8F9FA',
  },
  confirmDetailLabel: {
    fontSize: 15,
    color: '#7F8C8D',
    fontWeight: '500',
  },
  confirmDetailValue: {
    fontSize: 15,
    color: '#2D3561',
    fontWeight: '600',
    textAlign: 'right',
    flex: 1,
    marginLeft: 16,
  },
  confirmDetailPrice: {
    fontSize: 18,
    color: '#E74C3C',
    fontWeight: '700',
    textAlign: 'right',
    flex: 1,
    marginLeft: 16,
  },
  confirmNotice: {
    backgroundColor: '#FFF8E1',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#FFA726',
  },
  confirmNoticeText: {
    fontSize: 13,
    color: '#F57C00',
    fontWeight: '500',
    textAlign: 'center',
  },
  confirmButtons: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingVertical: 20,
    paddingBottom: 24,
    gap: 12,
  },
  confirmCancelButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#F5F7FA',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8ECF4',
  },
  confirmCancelButtonText: {
    fontSize: 16,
    color: '#7F8C8D',
    fontWeight: '600',
  },
  confirmSubmitButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#2D3561',
    alignItems: 'center',
    shadowColor: '#2D3561',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  confirmSubmitButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '700',
  },
});

export default ReservationModal;
