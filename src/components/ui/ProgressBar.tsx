import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors } from '@/theme/colors';

interface ProgressBarProps {
  total: number;
  completed: number;
}

export function ProgressBar({ total, completed }: ProgressBarProps) {
  // Prevent division by zero and NaN, clamp between 0 and 100
  const percentage = total > 0 ? Math.max(0, Math.min(100, (completed / total) * 100)) : 0;

  return (
    <View 
      style={styles.container} 
      accessibilityRole="progressbar" 
      accessibilityValue={{ min: 0, max: 100, now: percentage, text: `${completed} de ${total}` }}
    >
      <View style={[styles.fill, { width: `${percentage}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 8,
    backgroundColor: 'rgba(35, 44, 59, 0.15)',
    borderRadius: 4,
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: colors.success,
    borderRadius: 4,
  },
});
