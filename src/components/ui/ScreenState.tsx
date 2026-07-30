import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

export type ScreenStateVariant = 'loading' | 'empty' | 'error';

interface ScreenStateProps {
  variant: ScreenStateVariant;
  title?: string;
  message?: string;
}

export function ScreenState({ variant, title, message }: ScreenStateProps) {
  return (
    <View style={styles.container}>
      {variant === 'loading' && (
        <ActivityIndicator size="large" color={colors.brandPrimary} />
      )}
      
      {variant === 'empty' && (
        <View style={styles.iconPlaceholder} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden={true}>
          <Text style={styles.emoji} accessible={false}>🛒</Text>
        </View>
      )}

      {variant === 'error' && (
        <View style={styles.iconPlaceholder} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden={true}>
          <Text style={styles.emoji} accessible={false}>⚠️</Text>
        </View>
      )}

      {title && <Text style={styles.title}>{title}</Text>}
      {message && <Text style={styles.message}>{message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: colors.brandBackground,
  },
  iconPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    // Sombra sutil
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: 'rgba(35, 44, 59, 0.15)',
  },
  emoji: {
    fontSize: 40,
  },
  title: {
    ...typography.title2,
    color: colors.brandDark,
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    ...typography.body,
    color: colors.brandSlate,
    textAlign: 'center',
  },
});
