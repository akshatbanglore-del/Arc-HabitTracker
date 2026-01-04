import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useTheme } from '../../contexts/ThemeContext';
import { Typography } from '../../constants/theme';

interface ProgressRingProps {
  progress: number; // 0-100
  size: number;
  strokeWidth?: number;
  color?: string;
  backgroundColor?: string;
  showPercentage?: boolean;
  label?: string;
  labelPosition?: 'inside' | 'below';
  animationDuration?: number;
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export const ProgressRing: React.FC<ProgressRingProps> = ({
  progress,
  size,
  strokeWidth = 8,
  color,
  backgroundColor,
  showPercentage = true,
  label,
  labelPosition = 'inside',
  animationDuration = 1000,
}) => {
  const { theme } = useTheme();
  const animatedProgress = useSharedValue(0);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  const ringColor = color || theme.colors.primary;
  const ringBackground = backgroundColor || theme.colors.border;

  useEffect(() => {
    animatedProgress.value = withTiming(progress, {
      duration: animationDuration,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    });
  }, [progress, animationDuration]);

  const animatedProps = useAnimatedProps(() => {
    const strokeDashoffset = circumference - (circumference * animatedProgress.value) / 100;
    return {
      strokeDashoffset,
    };
  });

  return (
    <View style={styles.container}>
      <Svg width={size} height={size}>
        {/* Background circle */}
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={ringBackground}
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        
        {/* Progress circle */}
        <AnimatedCircle
          cx={center}
          cy={center}
          r={radius}
          stroke={ringColor}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeLinecap="round"
          strokeDasharray={circumference}
          animatedProps={animatedProps}
          transform={`rotate(-90 ${center} ${center})`}
        />
      </Svg>
      
      {/* Center content */}
      {(showPercentage || (label && labelPosition === 'inside')) && (
        <View style={[styles.centerContent, { width: size, height: size }]}>
          {showPercentage && (
            <Text
              style={[
                styles.percentage,
                {
                  color: theme.colors.text,
                  fontSize: size * 0.2,
                },
              ]}
            >
              {Math.round(progress)}%
            </Text>
          )}
          {label && labelPosition === 'inside' && (
            <Text
              style={[
                styles.label,
                {
                  color: theme.colors.textSecondary,
                  fontSize: size * 0.1,
                },
              ]}
            >
              {label}
            </Text>
          )}
        </View>
      )}
      
      {/* Label below */}
      {label && labelPosition === 'below' && (
        <Text
          style={[
            styles.labelBelow,
            { color: theme.colors.textSecondary },
          ]}
        >
          {label}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  centerContent: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  percentage: {
    fontWeight: Typography.fontWeights.bold,
  },
  label: {
    fontWeight: Typography.fontWeights.medium,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 4,
  },
  labelBelow: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.medium,
    marginTop: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
});

