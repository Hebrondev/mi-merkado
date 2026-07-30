import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import Animated, { FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';
import { GroceryItem } from '@/types/grocery';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';
import { StoreSelector } from './StoreSelector';
import { PriceInput } from './PriceInput';

interface ListItemProps {
  item: GroceryItem;
  onToggle?: (id: string) => void;
  onDelete?: (id: string) => void;
  onEdit?: (item: GroceryItem) => void;
  onUpdateStore?: (id: string, store: string | null) => void;
  onUpdatePrice?: (id: string, price: number | null) => void;
  readOnly?: boolean; // True for history view
}

export function ListItem({ 
  item, 
  onToggle, 
  onDelete, 
  onEdit, 
  onUpdateStore, 
  onUpdatePrice,
  readOnly = false 
}: ListItemProps) {
  
  const [storeSelectorVisible, setStoreSelectorVisible] = useState(false);

  const handleOptions = () => {
    Alert.alert(
      'Opciones',
      item.name,
      [
        { text: 'Editar nombre', onPress: () => onEdit && onEdit(item) },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              '¿Eliminar producto?',
              `Se eliminará "${item.name}" de la lista.`,
              [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Eliminar', style: 'destructive', onPress: () => onDelete && onDelete(item.id) },
              ]
            );
          },
        },
        { text: 'Cancelar', style: 'cancel' },
      ]
    );
  };

  return (
    <Animated.View 
      entering={FadeInDown.springify().mass(0.5)} 
      exiting={FadeOut.duration(200)}
      layout={LinearTransition.springify().mass(0.5)}
    >
      <Pressable 
        style={({ pressed }) => [
          styles.container, 
          item.isChecked && styles.containerChecked,
          pressed && !readOnly && styles.containerPressed
        ]}
        onPress={() => {
          if (!readOnly && onToggle) onToggle(item.id);
        }}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: item.isChecked, disabled: readOnly }}
        accessibilityLabel={`${item.name}. ${item.storeName ? `Tienda: ${item.storeName}.` : ''} ${item.priceCop ? `Precio: ${item.priceCop} COP.` : ''}`}
      >
        <View style={styles.topRow}>
          <View style={[
            styles.checkbox, 
            item.isChecked && styles.checkboxChecked,
            readOnly && styles.checkboxReadOnly
          ]}>
            {item.isChecked && <Text style={styles.checkmark}>✓</Text>}
          </View>
          
          <View style={styles.textContainer}>
            <Text 
              style={[styles.name, item.isChecked && styles.nameChecked]} 
              numberOfLines={2}
            >
              {item.name}
            </Text>
          </View>

          {!readOnly && (
            <Pressable 
              style={({ pressed }) => [styles.optionsButton, pressed && { opacity: 0.5 }]}
              onPress={(e) => { e.stopPropagation(); handleOptions(); }}
              accessibilityRole="button"
              accessibilityLabel={`Opciones para ${item.name}`}
            >
              <Text style={styles.optionsIcon}>⋮</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.bottomRow}>
          <View style={styles.storeWrapper}>
            <Text style={styles.label}>Tienda:</Text>
            {readOnly ? (
              <Text style={styles.readOnlyValue}>
                {item.storeName || 'Ninguna'}
              </Text>
            ) : (
              <Pressable
                style={styles.storeSelectorBtn}
                onPress={(e) => { e.stopPropagation(); setStoreSelectorVisible(true); }}
                accessibilityRole="button"
                accessibilityLabel={`Seleccionar tienda. Actual: ${item.storeName || 'Ninguna'}`}
              >
                <Text style={[styles.storeValue, !item.storeName && styles.placeholderValue]}>
                  {item.storeName || 'Seleccionar...'}
                </Text>
              </Pressable>
            )}
          </View>

          <View style={styles.priceWrapper} onStartShouldSetResponder={() => true}>
            <Text style={styles.label}>Precio:</Text>
            {readOnly ? (
              <Text style={styles.readOnlyValue}>
                {item.priceCop ? `$ ${item.priceCop.toLocaleString('es-CO')}` : 'N/A'}
              </Text>
            ) : (
              <PriceInput
                initialPrice={item.priceCop}
                itemName={item.name}
                onPriceChange={(newPrice) => {
                  if (onUpdatePrice) onUpdatePrice(item.id, newPrice);
                }}
              />
            )}
          </View>
        </View>

        {!readOnly && (
          <StoreSelector
            visible={storeSelectorVisible}
            currentStore={item.storeName}
            onClose={() => setStoreSelectorVisible(false)}
            onSelectStore={(newStore) => {
              if (onUpdateStore) onUpdateStore(item.id, newStore);
            }}
          />
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(35, 44, 59, 0.15)',
    overflow: 'hidden',
    paddingVertical: 12,
    paddingLeft: 16,
    paddingRight: 8, // Less padding on right due to options button
  },
  containerChecked: {
    backgroundColor: colors.brandBackground,
    borderColor: 'rgba(35, 44, 59, 0.1)',
  },
  containerPressed: {
    backgroundColor: 'rgba(0,0,0,0.02)',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.brandSlate,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.brandPrimary,
    borderColor: colors.brandPrimary,
  },
  checkboxReadOnly: {
    opacity: 0.5,
  },
  checkmark: {
    color: colors.white,
    fontSize: 14,
    fontWeight: 'bold',
  },
  textContainer: {
    flex: 1,
    paddingRight: 8,
  },
  name: {
    ...typography.bodyBold,
    color: colors.brandDark,
  },
  nameChecked: {
    textDecorationLine: 'line-through',
    color: colors.brandSlate,
  },
  optionsButton: {
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 44,
    minWidth: 44,
  },
  optionsIcon: {
    fontSize: 24,
    color: colors.brandSlate,
    fontWeight: 'bold',
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingLeft: 36, // Align with text (checkbox width 24 + margin 12)
    paddingRight: 8, // Align with options button
  },
  storeWrapper: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'flex-start',
    marginRight: 16,
  },
  priceWrapper: {
    flexDirection: 'column',
    alignItems: 'flex-end',
  },
  label: {
    ...typography.small,
    color: colors.brandSlate,
    marginBottom: 4,
  },
  storeSelectorBtn: {
    backgroundColor: colors.brandBackground,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(35, 44, 59, 0.1)',
    minWidth: 100,
  },
  storeValue: {
    ...typography.body,
    color: colors.brandDark,
  },
  placeholderValue: {
    color: colors.brandSlate,
  },
  readOnlyValue: {
    ...typography.body,
    color: colors.brandDark,
  }
});
