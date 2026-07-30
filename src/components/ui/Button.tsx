import React from 'react';
import { 
  Pressable, 
  Text, 
  StyleSheet, 
  StyleProp, 
  ViewStyle, 
  TextStyle, 
  ActivityIndicator 
} from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  textStyle,
  accessibilityLabel,
  accessibilityHint,
}: ButtonProps) {
  
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const getContainerStyle = (pressed: boolean) => {
    const baseStyle = [styles.container, style];
    
    if (disabled) {
      return [...baseStyle, styles.disabled];
    }

    switch (variant) {
      case 'primary':
        return [...baseStyle, styles.primary, pressed && styles.primaryPressed];
      case 'secondary':
        return [...baseStyle, styles.secondary, pressed && styles.secondaryPressed];
      case 'danger':
        return [...baseStyle, styles.danger, pressed && styles.dangerPressed];
      case 'ghost':
        return [...baseStyle, styles.ghost, pressed && styles.ghostPressed];
      default:
        return baseStyle;
    }
  };

  const getTextStyle = () => {
    if (disabled) {
      return [styles.textBase, styles.textDisabled, textStyle];
    }
    
    switch (variant) {
      case 'primary':
      case 'danger':
        return [styles.textBase, styles.textLight, textStyle];
      case 'secondary':
        return [styles.textBase, styles.textPrimary, textStyle];
      case 'ghost':
        return [styles.textBase, styles.textPrimary, textStyle];
      default:
        return [styles.textBase, textStyle];
    }
  };

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={onPress}
        onPressIn={() => { scale.value = withSpring(0.96); }}
        onPressOut={() => { scale.value = withSpring(1); }}
        disabled={disabled || loading}
        style={({ pressed }) => getContainerStyle(pressed)}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? title}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled: disabled || loading, busy: loading ? true : undefined }}
      >
        {loading ? (
          <ActivityIndicator color={variant === 'secondary' || variant === 'ghost' ? colors.brandPrimary : colors.white} />
        ) : (
          <Text style={getTextStyle()} numberOfLines={0}>{title}</Text>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52, // Large touch target
    flexDirection: 'row',
  },
  textBase: {
    ...typography.bodyBold,
    flexShrink: 1,
    textAlign: 'center',
  },
  // Primary
  primary: {
    backgroundColor: colors.brandPrimary,
  },
  primaryPressed: {
    opacity: 0.8,
  },
  // Secondary
  secondary: {
    backgroundColor: colors.brandLight,
  },
  secondaryPressed: {
    opacity: 0.8,
  },
  // Danger
  danger: {
    backgroundColor: colors.danger,
  },
  dangerPressed: {
    opacity: 0.8,
  },
  // Ghost
  ghost: {
    backgroundColor: 'transparent',
  },
  ghostPressed: {
    backgroundColor: 'rgba(35, 44, 59, 0.15)',
  },
  // Disabled
  disabled: {
    backgroundColor: 'rgba(35, 44, 59, 0.15)',
  },
  textLight: {
    color: colors.white,
  },
  textPrimary: {
    color: colors.brandDark, // Changed from brandPrimary so it reads well on brandLight
  },
  textDisabled: {
    color: colors.brandSlate,
  },
});
