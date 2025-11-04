import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Alert,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { DancheongHeader, TabBar, ProductCarousel } from '../../../shared';
import { TeacherCard, TeacherDetailModal, MatchingTab, ConsultationRequestModal, AddProductModal, RegistrationModal } from '../components';
import { fortuneService } from '../../../services/fortuneService';

/**
 * FortuneScreen 컴포넌트
 * 
 * 점사(운세 보기) 화면입니다.
 * 다양한 점술 서비스를 제공합니다.
 */
const FortuneScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  
  // 탭 데이터
  const tabs = [
    { key: 'jumsa', label: '점사' },
    { key: 'matching', label: '궁합소개팅' },
    { key: 'love', label: '연애' },
    { key: 'wealth', label: '금전' },
    { key: 'products', label: '상품' },
  ];

  // route 파라미터에서 initialTab을 가져와서 기본 탭 설정
  const initialTab = route.params?.initialTab || 'jumsa';
  const [selectedTab, setSelectedTab] = useState(initialTab);

  // initialTab이 변경되면 selectedTab 업데이트
  useEffect(() => {
    if (route.params?.initialTab) {
      setSelectedTab(route.params.initialTab);
    }
  }, [route.params?.initialTab]);
  
  // 등록 모달 열기 처리
  useEffect(() => {
    if (route.params?.openRegistrationModal) {
      setRegistrationModalVisible(true);
      // 파라미터 초기화하여 다시 열 수 있도록 함
      navigation.setParams({ openRegistrationModal: undefined });
    }
  }, [route.params?.openRegistrationModal, navigation]);
  
  // 모달 상태 관리
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  
  // 상담신청 모달 상태 관리
  const [consultationModalVisible, setConsultationModalVisible] = useState(false);
  
  // 상품 추가 모달 상태 관리
  const [addProductModalVisible, setAddProductModalVisible] = useState(false);
  
  // 점사 등록 모달 상태 관리
  const [registrationModalVisible, setRegistrationModalVisible] = useState(false);

  // 현재 사용자 권한 (전역 상태에서 가져오기)
  const userRole = global.userInfo?.role || 'customer';

  // 선생님 리스트 데이터 (상태로 관리)
  const [teachers, setTeachers] = useState([]);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // 검색 상태 추가
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredTeachers, setFilteredTeachers] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // 상품 카테고리 데이터 (백엔드 기반)
  const [productCategories, setProductCategories] = useState([]);


  // 데이터 로딩 함수 추가
  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const [teachersData, productsData] = await Promise.all([
        fortuneService.getTeachers({ limit: 20 }),
        fortuneService.getProducts({ limit: 20 })
      ]);
      setTeachers(teachersData);
      setProducts(productsData);
      // 카테고리 그룹핑 (홈 화면과 동일 소스 기반)
      const byCategory = productsData.reduce((acc, p) => {
        const cat = (p.category || p.category_name || 'others').toLowerCase();
        if (!acc[cat]) acc[cat] = [];
        acc[cat].push(p);
        return acc;
      }, {});

      const categoryMeta = {
        accessories: { title: '액세사리', emoji: '💎' },
        accessory: { title: '액세사리', emoji: '💎' },
        art: { title: '그림', emoji: '🎨' },
        painting: { title: '그림', emoji: '🎨' },
        talisman: { title: '부적', emoji: '🌟' },
        amulet: { title: '부적', emoji: '🌟' },
        incense: { title: '향/촛불', emoji: '🕯️' },
        others: { title: '기타', emoji: '🛍️' },
      };

      const categories = Object.keys(byCategory).map((key) => ({
        key,
        title: categoryMeta[key]?.title || key,
        emoji: categoryMeta[key]?.emoji || '🛍️',
        products: byCategory[key],
      }));
      // 카테고리 정렬: 액세사리, 그림, 부적 등 우선
      const order = ['accessories', 'accessory', 'art', 'painting', 'talisman', 'amulet', 'incense', 'others'];
      categories.sort((a, b) => (order.indexOf(a.key) === -1 ? 999 : order.indexOf(a.key)) - (order.indexOf(b.key) === -1 ? 999 : order.indexOf(b.key)));
      setProductCategories(categories);
      setFilteredTeachers(teachersData);
    } catch (error) {
      console.error('데이터 로딩 실패:', error);
      setError('데이터를 불러오는데 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  // useEffect 추가
  useEffect(() => {
    loadData();
  }, []);

  // 검색 함수 추가
  const handleSearch = async (query) => {
    if (!query.trim()) {
      setFilteredTeachers(teachers);
      return;
    }

    try {
      setIsSearching(true);
      const searchResults = await fortuneService.searchTeachers(query);
      setFilteredTeachers(searchResults);
    } catch (error) {
      console.error('검색 실패:', error);
      setFilteredTeachers([]);
    } finally {
      setIsSearching(false);
    }
  };

  // 검색 입력 핸들러
  const handleSearchInput = (text) => {
    setSearchQuery(text);
    if (text.trim()) {
      handleSearch(text);
    } else {
      setFilteredTeachers(teachers);
    }
  };

  const handleProductPress = (product) => {
    console.log(`${product.name} 상품 보기`);
    // TODO: 상품 상세 페이지로 이동
  };

  const handleAddProduct = (newProduct) => {
    setProductCategories(prevCategories => {
      return prevCategories.map(category => {
        if (category.key === newProduct.category) {
          return {
            ...category,
            products: [...category.products, newProduct]
          };
        }
        return category;
      });
    });
  };

  const handleOpenAddProductModal = () => {
    setAddProductModalVisible(true);
  };

  const handleCloseAddProductModal = () => {
    setAddProductModalVisible(false);
  };
  
  // 점사 등록 핸들러
  const handleRegistrationSubmit = (registrationData) => {
    console.log('점사 등록 데이터:', registrationData);
    
    // 새로운 선생님 데이터 생성
    const newTeacher = {
      id: teachers.length + 1,
      name: registrationData.name,
      location: registrationData.location,
      specialty: registrationData.specialty,
      image: registrationData.image || 'https://via.placeholder.com/150x150/6B73FF/FFFFFF?text=새선생님',
      price: registrationData.price || 70000,
      discountRate: registrationData.discountRate || 0,
      rating: 0,
      reviewCount: 0,
      introduction: registrationData.introduction || '자기소개를 입력해주세요.',
      introImages: registrationData.introImages || [],
    };
    
    // 선생님 리스트에 추가
    setTeachers(prevTeachers => [...prevTeachers, newTeacher]);
    
    // 등록 모달 닫기
    setRegistrationModalVisible(false);
    
    // 전역 상태 업데이트 - 등록 완료 상태로 변경
    if (global.userInfo) {
      global.userInfo.isRegistrationComplete = true;
    }
    
    // 성공 메시지 표시
    Alert.alert('등록 완료', '점사 등록이 완료되었습니다!');
  };
  
  // 등록 모달 닫기 핸들러
  const handleRegistrationClose = () => {
    setRegistrationModalVisible(false);
    // 점사탭으로 이동
    setSelectedTab('jumsa');
  };

  // 선생님 삭제 핸들러
  const handleDeleteTeacher = (teacherId) => {
    setTeachers(prevTeachers => 
      prevTeachers.filter(teacher => teacher.id !== teacherId)
    );
  };

  // 선생님 카드 클릭 핸들러
  const handleTeacherPress = (teacher) => {
    setSelectedTeacher(teacher);
    setModalVisible(true);
  };

  // 모달 닫기 핸들러
  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedTeacher(null);
  };

  // 상담신청 핸들러
  const handleConsultationRequest = () => {
    if (!global?.userInfo?.isLoggedIn) {
      setModalVisible(false);
      navigation.navigate('Login');
      return;
    }
    setModalVisible(false); // 선생님 상세 모달 닫기
    setConsultationModalVisible(true); // 상담신청 모달 열기
  };

  // 상담신청 모달 닫기 핸들러
  const handleCloseConsultationModal = () => {
    // 모든 모달 상태를 강제로 초기화
    setConsultationModalVisible(false);
    setModalVisible(false);
    setSelectedTeacher(null);
    
    // 약간의 지연 후 다시 한번 확인
    setTimeout(() => {
      setConsultationModalVisible(false);
      setModalVisible(false);
    }, 100);
  };

  // 선생님 카드 렌더링
  const renderTeacherItem = ({ item }) => (
    <TeacherCard 
      teacher={item} 
      onPress={handleTeacherPress}
      onDelete={handleDeleteTeacher}
      isMaster={userRole === 'master'}
    />
  );

  // 선택된 탭에 따른 컨텐츠 렌더링
  const renderTabContent = () => {
    switch (selectedTab) {
        case 'jumsa':
          return (
            <View style={styles.tabContent}>
              {/* 검색 바 */}
              <View style={styles.searchContainer}>
                <TextInput
                  style={styles.searchInput}
                  placeholder="점술사 이름, 전문분야로 검색하세요"
                  value={searchQuery}
                  onChangeText={handleSearchInput}
                  placeholderTextColor="#999"
                />
                {isSearching && (
                  <ActivityIndicator size="small" color="#8B4513" style={styles.searchLoader} />
                )}
              </View>

              {/* 선생님 목록 */}
              <FlatList
                data={filteredTeachers}
                renderItem={renderTeacherItem}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContainer}
                scrollEnabled={false}
              />

              {filteredTeachers.length === 0 && !isSearching && (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>
                    {searchQuery ? '검색 결과가 없습니다.' : '등록된 점술사가 없습니다.'}
                  </Text>
                </View>
              )}
            </View>
          );
      case 'matching':
        return <MatchingTab />;
      case 'love':
        return (
          <View>
            <View style={styles.tabHeader}>
              <Text style={styles.tabHeaderEmoji}>💝</Text>
              <Text style={styles.tabHeaderTitle}>연애 고민, 혼자 안고 계신가요?</Text>
              <Text style={styles.tabHeaderDesc}>
                사랑의 아픔과 기쁨을 함께 나눌 수 있는{'\n'}
                연애 전문 선생님들이 여러분을 기다립니다
              </Text>
            </View>
            <FlatList
              data={teachers}
              renderItem={renderTeacherItem}
              keyExtractor={(item) => item.id.toString()}
              contentContainerStyle={styles.listContainer}
              scrollEnabled={false}
            />
          </View>
        );
      case 'wealth':
        return (
          <View>
            <View style={styles.tabHeader}>
              <Text style={styles.tabHeaderEmoji}>💰</Text>
              <Text style={styles.tabHeaderTitle}>금전 고민, 누구에게도 말 못하셨나요?</Text>
              <Text style={styles.tabHeaderDesc}>
                재물과 금전 고민을 함께 나눌 수 있는{'\n'}
                전문가 선생님들입니다
              </Text>
            </View>
            <FlatList
              data={teachers}
              renderItem={renderTeacherItem}
              keyExtractor={(item) => item.id.toString()}
              contentContainerStyle={styles.listContainer}
              scrollEnabled={false}
            />
          </View>
        );
      case 'products':
        return (
          <ScrollView style={styles.productsScrollView}>
            <View style={styles.tabHeader}>
              <Text style={styles.tabHeaderEmoji}>🏛️</Text>
              <Text style={styles.tabHeaderTitle}>길물 - 행운상품</Text>
              <Text style={styles.tabHeaderDesc}>
                운을 끌어올리는 특별한 상품들로{'\n'}
                여러분의 행운을 더해보세요
              </Text>
              {/* Master 권한일 때 상품 추가 버튼 */}
              {userRole === 'master' && (
                <TouchableOpacity
                  style={styles.addProductButton}
                  onPress={handleOpenAddProductModal}
                >
                  <Text style={styles.addProductButtonText}>+ 상품 추가</Text>
                </TouchableOpacity>
              )}
            </View>
            
            {/* 각 카테고리별 상품 섹션 */}
            {productCategories.map((category) => (
              <View key={category.key} style={styles.categorySection}>
                <View style={styles.categoryHeader}>
                  <Text style={styles.categoryEmoji}>{category.emoji}</Text>
                  <Text style={styles.categoryTitle}>{category.title}</Text>
                </View>
                <ProductCarousel 
                  products={category.products}
                  onProductPress={handleProductPress}
                />
              </View>
            ))}
          </ScrollView>
        );
      default:
        return null;
    }
  };

  // 로딩 상태 UI
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#8B4513" />
        <Text style={styles.loadingText}>데이터를 불러오는 중...</Text>
      </View>
    );
  }

  // 에러 상태 UI
  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadData}>
          <Text style={styles.retryButtonText}>다시 시도</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* 단청 헤더 */}
      <DancheongHeader onSearchPress={handleSearch} />
      
      {/* 탭 영역 */}
      <TabBar
        tabs={tabs}
        selectedTab={selectedTab}
        onTabPress={setSelectedTab}
      />

      <ScrollView style={styles.content}>
        {/* 선택된 탭의 컨텐츠 */}
        {renderTabContent()}
      </ScrollView>

      {/* 선생님 상세 모달 */}
      {modalVisible && (
        <TeacherDetailModal
          visible={modalVisible}
          teacher={selectedTeacher}
          onClose={handleCloseModal}
          userRole={userRole}
          onConsultationRequest={handleConsultationRequest}
        />
      )}

      {/* 상담신청 모달 */}
      {consultationModalVisible && (
        <ConsultationRequestModal
          visible={consultationModalVisible}
          teacher={selectedTeacher}
          onClose={handleCloseConsultationModal}
        />
      )}

      {/* 상품 추가 모달 */}
      {addProductModalVisible && (
        <AddProductModal
          visible={addProductModalVisible}
          onClose={handleCloseAddProductModal}
          onAddProduct={handleAddProduct}
        />
      )}
      
      {/* 점사 등록 모달 */}
      {registrationModalVisible && (
        <RegistrationModal
          visible={registrationModalVisible}
          onClose={handleRegistrationClose}
          onSubmit={handleRegistrationSubmit}
        />
      )}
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
  },
  listContainer: {
    padding: 16,
    paddingTop: 8,
  },
  tabHeader: {
    backgroundColor: '#F5F7FA',
    paddingVertical: 32,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E8EBED',
  },
  tabHeaderEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  tabHeaderTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D3561',
    textAlign: 'center',
    marginBottom: 8,
  },
  tabHeaderDesc: {
    fontSize: 15,
    color: '#7F8C8D',
    textAlign: 'center',
    lineHeight: 22,
  },
  section: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    marginTop: 16,
    padding: 40,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  emoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  message: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2D3561',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#7F8C8D',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  featureList: {
    width: '100%',
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureBullet: {
    fontSize: 16,
    color: '#2D3561',
    fontWeight: '700',
    marginRight: 12,
  },
  featureText: {
    fontSize: 15,
    color: '#4A5568',
    flex: 1,
  },
  button: {
    backgroundColor: '#2D3561',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  productsScrollView: {
    flex: 1,
  },
  categorySection: {
    marginBottom: 24,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#F8F9FA',
    marginBottom: 8,
  },
  categoryEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3561',
  },
  addProductButton: {
    backgroundColor: '#2D3561',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginTop: 12,
    alignSelf: 'center',
  },
  addProductButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  // 검색 및 로딩 스타일
  tabContent: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    paddingVertical: 8,
  },
  searchLoader: {
    marginLeft: 8,
  },
  listContainer: {
    paddingHorizontal: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F7FA',
  },
  loadingText: {
    marginTop: 10,
    color: '#8B4513',
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F7FA',
    padding: 20,
  },
  errorText: {
    color: '#E74C3C',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#2D3561',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default FortuneScreen;

