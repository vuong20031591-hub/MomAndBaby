/**
 * TypingIndicator Component
 * Show animated typing indicator when AI is responding
 */

import { HomeColors, scaleSize, Spacing, BorderRadius } from '@/constants/home';
import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Animated } from 'react-native';

export default function TypingIndicator() {
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animateDot = (dot: Animated.Value, delay: number) => {
      return Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(dot, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
        ])
      );
    };

    const animations = Animated.parallel([
      animateDot(dot1, 0),
      animateDot(dot2, 150),
      animateDot(dot3, 300),
    ]);

    animations.start();

    return () => animations.stop();
  }, [dot1, dot2, dot3]);

  const dotOpacity = (dot: Animated.Value) => ({
    opacity: dot.interpolate({
      inputRange: [0, 1],
      outputRange: [0.3, 1],
    }),
    transform: [
      {
        translateY: dot.interpolate({
          inputRange: [0, 1],
          outputRange: [0, -scaleSize(4)],
        }),
      },
    ],
  });

  return (
    <View style={styles.container}>
      <View style={styles.bubble}>
        <View style={styles.dotsContainer}>
          <Animated.View style={[styles.dot, dotOpacity(dot1)]} />
          <Animated.View style={[styles.dot, dotOpacity(dot2)]} />
          <Animated.View style={[styles.dot, dotOpacity(dot3)]} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: Spacing.xs,
    paddingHorizontal: Spacing.lg,
    alignItems: 'flex-start',
  },
  bubble: {
    backgroundColor: HomeColors.neutralN01,
    paddingVertical: scaleSize(16),
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderBottomLeftRadius: scaleSize(4),
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scaleSize(6),
  },
  dot: {
    width: scaleSize(8),
    height: scaleSize(8),
    borderRadius: scaleSize(4),
    backgroundColor: HomeColors.neutralMain,
  },
});
