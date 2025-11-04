import { useState } from 'react';
import { launchImageLibrary } from 'react-native-image-picker';

/**
 * useImagePicker 훅
 * 
 * 이미지 선택 기능을 제공합니다.
 */
export const useImagePicker = () => {
  const [selectedImage, setSelectedImage] = useState(null);

  const pickImage = () => {
    return new Promise((resolve, reject) => {
      const options = {
        mediaType: 'photo',
        quality: 0.8,
        maxWidth: 800,
        maxHeight: 800,
      };

      launchImageLibrary(options, (response) => {
        if (response.didCancel) {
          resolve(null);
        } else if (response.errorMessage) {
          reject(new Error(response.errorMessage));
        } else if (response.assets && response.assets[0]) {
          setSelectedImage(response.assets[0]);
          resolve(response);
        } else {
          resolve(null);
        }
      });
    });
  };

  const clearImage = () => {
    setSelectedImage(null);
  };

  return {
    selectedImage,
    pickImage,
    clearImage,
  };
};
