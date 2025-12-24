import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface ProgressBarProps {
  progress: number; // 0-100
  height?: number;
  showPercentage?: boolean;
  showLabels?: boolean;
  minLabel?: string;
  maxLabel?: string;
  color?: string; // Main color for the progress bar
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  height = 10,
  showPercentage = false,
  showLabels = false,
  minLabel,
  maxLabel,
  color = '#00C166',
}) => {
  const clampedProgress = Math.max(0, Math.min(100, progress));

  // Convert hex color to RGB for lighter version
  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : { r: 0, g: 194, b: 102 };
  };

  const rgb = hexToRgb(color);
  const lightColor = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.1)`;
  const darkColor = color;

  return (
    <View style={styles.container}>
      {showPercentage && (
        <View style={styles.percentageContainer}>
          <View style={[styles.percentageBadge, { height: height + 4 }]}>
            <Text style={styles.percentageText}>{Math.round(clampedProgress)}%</Text>
          </View>
        </View>
      )}
      <View style={[styles.track, { height, backgroundColor: lightColor }]}>
        {clampedProgress > 0 && (
          <View
            style={[
              styles.fill,
              {
                width: `${clampedProgress}%`,
                height,
                backgroundColor: darkColor,
                position: 'absolute',
                left: 0,
                top: 0,
              },
            ]}
          />
        )}
      </View>
      {showLabels && (
        <View style={styles.labels}>
          <Text style={styles.labelText}>{minLabel || '0'}</Text>
          <Text style={styles.labelText}>{maxLabel || ''}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  percentageContainer: {
    alignItems: 'flex-end',
    marginBottom: 4,
  },
  percentageBadge: {
    backgroundColor: '#E8F5E9',
    borderRadius: 10,
    paddingHorizontal: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  percentageText: {
    fontSize: 12,
    color: '#00C166',
    fontWeight: '600',
  },
  track: {
    borderRadius: 10,
    overflow: 'hidden',
    position: 'relative',
  },
  fill: {
    borderRadius: 10,
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  labelText: {
    fontSize: 12,
    color: '#999',
  },
});

