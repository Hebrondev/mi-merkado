import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  StyleSheet, 
  Pressable 
} from 'react-native';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';
import { formatCop } from '@/utils/currency';

interface PriceInputProps {
  initialPrice: number | null;
  onPriceChange: (price: number | null) => void;
  itemName: string;
}

export function PriceInput({ initialPrice, onPriceChange, itemName }: PriceInputProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [localValue, setLocalValue] = useState<string>('');

  // Sync with external changes if not editing
  useEffect(() => {
    if (!isEditing) {
      setLocalValue(initialPrice !== null ? initialPrice.toString() : '');
    }
  }, [initialPrice, isEditing]);

  const handleSave = () => {
    setIsEditing(false);
    const numericStr = localValue.replace(/[^0-9]/g, '');
    
    if (numericStr === '') {
      if (initialPrice !== null) {
        onPriceChange(null);
      }
      return;
    }

    const numericValue = parseInt(numericStr, 10);
    if (!isNaN(numericValue) && numericValue > 0) {
      if (numericValue !== initialPrice) {
        onPriceChange(numericValue);
      }
    } else {
      // Revert if invalid
      setLocalValue(initialPrice !== null ? initialPrice.toString() : '');
    }
  };

  const handleBlur = () => {
    handleSave();
  };

  const handleSubmit = () => {
    handleSave();
  };

  if (!isEditing) {
    return (
      <Pressable 
        onPress={(e) => {
          e.stopPropagation();
          setIsEditing(true);
        }}
        style={styles.container}
        accessibilityRole="button"
        accessibilityLabel={`Precio de ${itemName}: ${initialPrice !== null ? formatCop(initialPrice) : 'No definido'}. Toca para editar.`}
      >
        <Text style={[styles.text, initialPrice === null && styles.textPlaceholder]}>
          {initialPrice !== null ? formatCop(initialPrice) : 'Agregar precio'}
        </Text>
      </Pressable>
    );
  }

  return (
    <View style={styles.inputContainer} onStartShouldSetResponder={() => true}>
      <Text style={styles.currencySymbol}>$</Text>
      <TextInput
        style={styles.input}
        value={localValue}
        onChangeText={(text) => {
          // Allow only digits
          setLocalValue(text.replace(/[^0-9]/g, ''));
        }}
        onBlur={handleBlur}
        onSubmitEditing={handleSubmit}
        keyboardType="numeric"
        autoFocus
        selectTextOnFocus
        accessibilityLabel={`Editar precio de ${itemName} en pesos`}
        placeholder="0"
        placeholderTextColor={colors.brandSlate}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: colors.brandBackground,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(35, 44, 59, 0.1)',
    minWidth: 90,
    alignItems: 'center',
  },
  text: {
    ...typography.bodyBold,
    color: colors.brandDark,
  },
  textPlaceholder: {
    ...typography.body,
    color: colors.brandSlate,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.brandPrimary,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    minWidth: 90,
  },
  currencySymbol: {
    ...typography.bodyBold,
    color: colors.brandDark,
    marginRight: 4,
  },
  input: {
    ...typography.bodyBold,
    color: colors.brandDark,
    padding: 0,
    minWidth: 50,
  },
});
