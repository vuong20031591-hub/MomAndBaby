import { router } from 'expo-router';
import React from 'react';
import { Dimensions, StyleSheet, TouchableOpacity } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BASE_WIDTH = 393;
const scaleSize = (size: number) => (SCREEN_WIDTH / BASE_WIDTH) * size;

const BackArrowIcon = () => (
  <Svg width={scaleSize(24)} height={scaleSize(24)} viewBox="0 0 24 24" fill="none">
    <Path
      d="M9.57 5.93L3.5 12L9.57 18.07"
      stroke="#0D0D0D"
      strokeWidth="1.5"
      strokeMiterlimit="10"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M20.5 12H3.67"
      stroke="#0D0D0D"
      strokeWidth="1.5"
      strokeMiterlimit="10"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

interface BackButtonProps {
  onPress?: () => void;
}

export const BackButton: React.FC<BackButtonProps> = ({ onPress }) => {
  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.back();
    }
  };

  return (
    <TouchableOpacity style={styles.backButton} onPress={handlePress} activeOpacity={0.7}>
      <BackArrowIcon />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  backButton: {
    width: scaleSize(40),
    height: scaleSize(40),
    borderRadius: scaleSize(100),
    backgroundColor: '#F7F7F7',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

