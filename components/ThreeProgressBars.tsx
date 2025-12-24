import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { ProgressBar } from './ProgressBar';

interface ThreeProgressBarsProps {
  stepsProgress: number; // 0-100
  minutesProgress: number; // 0-100
  caloriesProgress: number; // 0-100
  size?: number;
  orientation?: 'horizontal' | 'vertical';
}

const { width } = Dimensions.get('window');
const DEFAULT_SIZE = width * 0.25;

export const ThreeProgressBars: React.FC<ThreeProgressBarsProps> = ({
  stepsProgress,
  minutesProgress,
  caloriesProgress,
  size = DEFAULT_SIZE,
  orientation = 'horizontal',
}) => {
  if (orientation === 'vertical') {
    return (
      <View style={[styles.container, { width: size, height: size }]}>
        <View style={styles.progressItem}>
          <ProgressBar
            progress={stepsProgress}
            height={8}
            color="#00C166"
          />
        </View>
        <View style={styles.progressItem}>
          <ProgressBar
            progress={minutesProgress}
            height={8}
            color="#4A90E2"
          />
        </View>
        <View style={styles.progressItem}>
          <ProgressBar
            progress={caloriesProgress}
            height={8}
            color="#FF6B9D"
          />
        </View>
      </View>
    );
  }

  // Horizontal layout (for date selector)
  return (
    <View style={[styles.containerHorizontal, { width: size, height: size }]}>
      <View style={styles.progressItemHorizontal}>
        <ProgressBar
          progress={stepsProgress}
          height={3}
          color="#00C166"
        />
      </View>
      <View style={styles.progressItemHorizontal}>
        <ProgressBar
          progress={minutesProgress}
          height={3}
          color="#4A90E2"
        />
      </View>
      <View style={styles.progressItemHorizontal}>
        <ProgressBar
          progress={caloriesProgress}
          height={3}
          color="#FF6B9D"
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  containerHorizontal: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
    padding: 4,
  },
  progressItem: {
    width: '100%',
  },
  progressItemHorizontal: {
    width: '100%',
  },
});

