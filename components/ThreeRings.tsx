import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';

interface ThreeRingsProps {
  stepsProgress: number; // 0-100
  minutesProgress: number; // 0-100
  caloriesProgress: number; // 0-100
  size?: number;
}

const { width } = Dimensions.get('window');
const DEFAULT_SIZE = width * 0.25;

export const ThreeRings: React.FC<ThreeRingsProps> = ({
  stepsProgress,
  minutesProgress,
  caloriesProgress,
  size = DEFAULT_SIZE,
}) => {
  const centerX = size / 2;
  const centerY = size / 2;
  const radius1 = size * 0.35; // Outer ring (green)
  const radius2 = size * 0.28; // Middle ring (blue)
  const radius3 = size * 0.21; // Inner ring (pink)

  // Heart shape path (simplified - circular arc for now)
  const createHeartPath = (radius: number, progress: number) => {
    const clampedProgress = Math.max(0, Math.min(100, progress));
    const angle = (clampedProgress / 100) * 2 * Math.PI;
    const startAngle = -Math.PI / 2; // Start from top
    const endAngle = startAngle + angle;

    // Create circular arc path
    const x1 = centerX + radius * Math.cos(startAngle);
    const y1 = centerY + radius * Math.sin(startAngle);
    const x2 = centerX + radius * Math.cos(endAngle);
    const y2 = centerY + radius * Math.sin(endAngle);

    const largeArcFlag = angle > Math.PI ? 1 : 0;
    const path = `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`;

    return path;
  };

  const outerPath = createHeartPath(radius1, stepsProgress);
  const middlePath = createHeartPath(radius2, minutesProgress);
  const innerPath = createHeartPath(radius3, caloriesProgress);

  // Create full circle paths for background (light color)
  const createFullCirclePath = (radius: number) => {
    const startAngle = -Math.PI / 2;
    const endAngle = (3 * Math.PI) / 2; // Full circle
    const x1 = centerX + radius * Math.cos(startAngle);
    const y1 = centerY + radius * Math.sin(startAngle);
    const x2 = centerX + radius * Math.cos(endAngle);
    const y2 = centerY + radius * Math.sin(endAngle);
    return `M ${x1} ${y1} A ${radius} ${radius} 0 1 1 ${x2} ${y2} A ${radius} ${radius} 0 1 1 ${x1} ${y1}`;
  };

  const outerFullPath = createFullCirclePath(radius1);
  const middleFullPath = createFullCirclePath(radius2);
  const innerFullPath = createFullCirclePath(radius3);

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Background rings (light color) - full circles */}
        {/* Outer ring background (green - light) */}
        <Path
          d={outerFullPath}
          fill="none"
          stroke="rgba(0, 193, 102, 0.1)"
          strokeWidth={3}
          strokeLinecap="round"
        />
        {/* Middle ring background (blue - light) */}
        <Path
          d={middleFullPath}
          fill="none"
          stroke="rgba(74, 144, 226, 0.1)"
          strokeWidth={3}
          strokeLinecap="round"
        />
        {/* Inner ring background (pink - light) */}
        <Path
          d={innerFullPath}
          fill="none"
          stroke="rgba(255, 107, 157, 0.1)"
          strokeWidth={3}
          strokeLinecap="round"
        />
        
        {/* Progress rings (dark color) - actual progress */}
        {/* Outer ring (green) - steps */}
        {stepsProgress > 0 && (
          <Path
            d={outerPath}
            fill="none"
            stroke="#00C166"
            strokeWidth={3}
            strokeLinecap="round"
          />
        )}
        {/* Middle ring (blue) - minutes */}
        {minutesProgress > 0 && (
          <Path
            d={middlePath}
            fill="none"
            stroke="#4A90E2"
            strokeWidth={3}
            strokeLinecap="round"
          />
        )}
        {/* Inner ring (pink) - calories */}
        {caloriesProgress > 0 && (
          <Path
            d={innerPath}
            fill="none"
            stroke="#FF6B9D"
            strokeWidth={3}
            strokeLinecap="round"
          />
        )}
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

