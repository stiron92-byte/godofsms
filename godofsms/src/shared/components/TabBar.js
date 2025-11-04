import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';

/**
 * TabBar 컴포넌트
 * 
 * 재사용 가능한 탭바 컴포넌트입니다.
 * @param {Array} tabs - 탭 데이터 배열 [{ key: 'tab1', label: '탭1' }, ...]
 * @param {string} selectedTab - 현재 선택된 탭의 key
 * @param {Function} onTabPress - 탭 선택 시 호출되는 함수
 */
const TabBar = ({ tabs, selectedTab, onTabPress }) => {
  return (
    <View style={styles.tabScrollView}>
      <View style={styles.tabContainer}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={styles.tab}
            onPress={() => onTabPress(tab.key)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.tabText,
                selectedTab === tab.key && styles.selectedTabText,
              ]}
            >
              {tab.label}
            </Text>
            {selectedTab === tab.key && (
              <View style={styles.tabUnderline} />
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  tabScrollView: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E8EBED',
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 0,
  },
  tab: {
    paddingVertical: 16,
    paddingHorizontal: 8,
    marginRight: 16,
    position: 'relative',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#95A5A6',
  },
  selectedTabText: {
    color: '#2D3561',
    fontWeight: '600',
  },
  tabUnderline: {
    position: 'absolute',
    bottom: 0,
    left: 8,
    right: 8,
    height: 3,
    backgroundColor: '#2D3561',
    borderRadius: 2,
  },
});

export default TabBar;

