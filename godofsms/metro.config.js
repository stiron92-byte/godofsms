const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

/**
 * Metro 설정
 * 
 * Metro는 React Native를 위한 JavaScript 번들러입니다.
 * 이 설정 파일에서 Metro의 동작을 커스터마이징할 수 있습니다.
 * 
 * @type {import('metro-config').MetroConfig}
 */
const config = {
  transformer: {
    getTransformOptions: async () => ({
      transform: {
        experimentalImportSupport: false,
        inlineRequires: true,
      },
    }),
  },
  resolver: {
    // 추가 확장자가 필요한 경우 여기에 추가
    sourceExts: ['jsx', 'js', 'ts', 'tsx', 'json'],
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
