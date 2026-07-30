import React, { useState, useMemo } from 'react';
import { 
  Modal, 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  Pressable, 
  TextInput,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView
} from 'react-native';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';
import { DEFAULT_STORES } from '@/constants/stores';
import { useGroceryStore } from '@/store/useGroceryStore';
import { Button } from '../ui/Button';

interface StoreSelectorProps {
  visible: boolean;
  onClose: () => void;
  currentStore: string | null;
  onSelectStore: (storeName: string | null) => void;
}

export function StoreSelector({ visible, onClose, currentStore, onSelectStore }: StoreSelectorProps) {
  const [searchText, setSearchText] = useState('');
  const customStores = useGroceryStore(state => state.customStores);
  const addCustomStore = useGroceryStore(state => state.addCustomStore);

  // Combine and filter stores based on search
  const filteredStores = useMemo(() => {
    const allStores = [...DEFAULT_STORES, ...customStores];
    const searchLower = searchText.trim().toLowerCase();
    
    // Deduplicate just in case (though store logic handles it, good for UI)
    const uniqueStores = Array.from(new Set(allStores));
    
    if (!searchLower) return uniqueStores;
    return uniqueStores.filter(store => store.toLowerCase().includes(searchLower));
  }, [searchText, customStores]);

  const handleSelect = (storeName: string) => {
    onSelectStore(storeName);
    onClose();
  };

  const handleClear = () => {
    onSelectStore(null);
    onClose();
  };

  const handleAddNewStore = () => {
    const newStore = searchText.trim().replace(/\s+/g, ' ');
    if (newStore) {
      addCustomStore(newStore);
      onSelectStore(newStore);
      onClose();
    }
  };

  const showAddOption = searchText.trim() !== '' && 
    !filteredStores.some(s => s.toLowerCase() === searchText.trim().toLowerCase());

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
      accessibilityViewIsModal={true}
    >
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView 
          style={styles.container} 
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.header}>
            <Text style={styles.title} accessibilityRole="header">
              Seleccionar tienda
            </Text>
            <Pressable 
              onPress={onClose} 
              style={styles.closeButton}
              accessibilityRole="button"
              accessibilityLabel="Cerrar selector de tienda"
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </Pressable>
          </View>

          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar o agregar tienda..."
              placeholderTextColor={colors.brandSlate}
              value={searchText}
              onChangeText={setSearchText}
              accessibilityLabel="Buscar o escribir nombre de tienda nueva"
              returnKeyType="search"
            />
          </View>

          <FlatList
            data={filteredStores}
            keyExtractor={(item) => item}
            style={styles.list}
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <Pressable
                style={[
                  styles.storeRow,
                  currentStore === item && styles.storeRowSelected
                ]}
                onPress={() => handleSelect(item)}
                accessibilityRole="button"
                accessibilityLabel={`Tienda ${item}`}
                accessibilityState={{ selected: currentStore === item }}
              >
                <Text style={[
                  styles.storeText,
                  currentStore === item && styles.storeTextSelected
                ]}>
                  {item}
                </Text>
                {currentStore === item && (
                  <Text style={styles.checkmark} accessible={false}>✓</Text>
                )}
              </Pressable>
            )}
            ListEmptyComponent={() => (
              !showAddOption ? (
                <Text style={styles.emptyText}>No se encontraron tiendas.</Text>
              ) : null
            )}
            ListFooterComponent={() => (
              <View style={styles.footerContainer}>
                {showAddOption && (
                  <Pressable
                    style={styles.addStoreButton}
                    onPress={handleAddNewStore}
                    accessibilityRole="button"
                    accessibilityLabel={`Guardar nueva tienda: ${searchText.trim()}`}
                  >
                    <Text style={styles.addStoreText}>
                      + Agregar "{searchText.trim()}"
                    </Text>
                  </Pressable>
                )}
                
                {currentStore && (
                  <Pressable
                    style={styles.clearButton}
                    onPress={handleClear}
                    accessibilityRole="button"
                    accessibilityLabel="Limpiar tienda seleccionada"
                  >
                    <Text style={styles.clearButtonText}>Quitar tienda actual</Text>
                  </Pressable>
                )}
              </View>
            )}
          />
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.brandBackground,
  },
  container: {
    flex: 1,
    backgroundColor: colors.brandBackground,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderColor: 'rgba(35, 44, 59, 0.15)',
    backgroundColor: colors.white,
  },
  title: {
    ...typography.title2,
    color: colors.brandDark,
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    ...typography.title2,
    color: colors.brandSlate,
  },
  searchContainer: {
    padding: 16,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderColor: 'rgba(35, 44, 59, 0.15)',
  },
  searchInput: {
    ...typography.body,
    backgroundColor: colors.brandBackground,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    color: colors.brandDark,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 24,
  },
  storeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderColor: 'rgba(35, 44, 59, 0.15)',
  },
  storeRowSelected: {
    backgroundColor: colors.brandLight,
  },
  storeText: {
    ...typography.body,
    color: colors.brandDark,
  },
  storeTextSelected: {
    ...typography.bodyBold,
    color: colors.brandDark,
  },
  checkmark: {
    ...typography.bodyBold,
    color: colors.brandDark,
  },
  emptyText: {
    ...typography.body,
    color: colors.brandSlate,
    textAlign: 'center',
    marginTop: 24,
  },
  footerContainer: {
    padding: 16,
    gap: 12,
  },
  addStoreButton: {
    padding: 16,
    backgroundColor: colors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.brandPrimary,
    borderStyle: 'dashed',
    alignItems: 'center',
  },
  addStoreText: {
    ...typography.bodyBold,
    color: colors.brandPrimary,
  },
  clearButton: {
    padding: 16,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 8,
    alignItems: 'center',
  },
  clearButtonText: {
    ...typography.bodyBold,
    color: colors.danger,
  },
});
