import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  KeyboardAvoidingView, 
  Platform,
  Alert,
  TextInput
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { LinearTransition } from 'react-native-reanimated';
import { useGroceryStore, selectSortedItems } from '@/store/useGroceryStore';
import { calculatePurchasedTotal } from '@/utils/groceryTotals';
import { formatCop } from '@/utils/currency';
import { GroceryItem } from '@/types/grocery';
import { ListItem } from '@/components/grocery/ListItem';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { ScreenState } from '@/components/ui/ScreenState';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

export default function ActiveListScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  // Store selectors
  const list = useGroceryStore((state) => state.lists.find(l => l.id === id));
  const updateListTitle = useGroceryStore((state) => state.updateListTitle);
  const addItem = useGroceryStore((state) => state.addItem);
  const toggleItemCheck = useGroceryStore((state) => state.toggleItemCheck);
  const deleteItem = useGroceryStore((state) => state.deleteItem);
  const editItem = useGroceryStore((state) => state.editItem);
  const completeList = useGroceryStore((state) => state.completeList);

  // Local state
  const [newItemName, setNewItemName] = useState('');
  const [editingTitle, setEditingTitle] = useState('');
  const [isEditingTitle, setIsEditingTitle] = useState(false);

  // Initialize title
  useEffect(() => {
    if (list && !isEditingTitle) {
      setEditingTitle(list.title);
    }
  }, [list?.title, isEditingTitle]);

  if (!list) {
    return (
      <ScreenState 
        variant="error" 
        title="Lista no encontrada" 
        message="La lista que buscas no existe o fue eliminada." 
      />
    );
  }

  const items = selectSortedItems(list);
  const totalItems = items.length;
  const completedItems = items.filter(i => i.isChecked).length;
  const canComplete = totalItems > 0;

  const handleTitleBlur = () => {
    setIsEditingTitle(false);
    if (editingTitle.trim() && editingTitle.trim() !== list.title) {
      updateListTitle(list.id, editingTitle);
    } else {
      setEditingTitle(list.title); // Reset if empty
    }
  };

  const handleAddItem = () => {
    if (newItemName.trim()) {
      addItem(list.id, newItemName);
      setNewItemName('');
    }
  };

  const handleEditItemName = (item: GroceryItem) => {
    Alert.prompt(
      'Editar producto',
      'Ingresa el nuevo nombre:',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Guardar', 
          onPress: (newName?: string) => {
            if (newName && newName.trim()) {
              editItem(list.id, item.id, { name: newName });
            }
          }
        },
      ],
      'plain-text',
      item.name
    );
  };

  const handleCompleteList = () => {
    Alert.alert(
      '¿Finalizar mercado?',
      'Se marcará esta lista como completada y pasará a tu historial.',
      [
        { text: 'Seguir comprando', style: 'cancel' },
        { 
          text: 'Finalizar', 
          style: 'default',
          onPress: () => {
            completeList(list.id);
            router.replace('/'); // Volver al dashboard
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView 
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Button 
            variant="ghost" 
            title="← Volver" 
            onPress={() => router.back()} 
            style={styles.backButton}
          />
          
          <TextInput
            style={styles.titleInput}
            value={editingTitle}
            onChangeText={setEditingTitle}
            onFocus={() => setIsEditingTitle(true)}
            onBlur={handleTitleBlur}
            onSubmitEditing={handleTitleBlur}
            returnKeyType="done"
            accessibilityLabel="Título de la lista"
            accessibilityHint="Toca para editar el nombre de la lista"
          />

          <View style={styles.progressWrapper}>
            <ProgressBar total={totalItems} completed={completedItems} />
            <View style={styles.statsRow}>
              <Text style={styles.progressText}>
                {completedItems} de {totalItems} comprados
              </Text>
              <Text style={styles.totalText}>
                Total: {formatCop(calculatePurchasedTotal(list.items))}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.inputContainer}>
          <Input 
            placeholder="Agrega un producto..." 
            value={newItemName}
            onChangeText={setNewItemName}
            onSubmitEditing={handleAddItem}
            returnKeyType="done"
            accessibilityLabel="Nuevo producto"
          />
        </View>

        <Animated.FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          itemLayoutAnimation={LinearTransition.springify().mass(0.5)}
          renderItem={({ item }) => (
            <ListItem 
              item={item} 
              onToggle={(itemId) => toggleItemCheck(list.id, itemId)}
              onDelete={(itemId) => deleteItem(list.id, itemId)}
              onEdit={handleEditItemName}
              onUpdateStore={(itemId, store) => useGroceryStore.getState().setItemStore(list.id, itemId, store)}
              onUpdatePrice={(itemId, price) => useGroceryStore.getState().setItemPrice(list.id, itemId, price)}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>Tu lista está vacía.</Text>
              <Text style={styles.emptySubText}>Agrega productos para empezar.</Text>
            </View>
          }
        />

        <View style={styles.footer}>
          <Button 
            title="Finalizar mercado" 
            onPress={handleCompleteList} 
            disabled={!canComplete}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.brandBackground,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
    backgroundColor: colors.brandBackground,
  },
  backButton: {
    alignSelf: 'flex-start',
    minHeight: 44,
    paddingHorizontal: 0,
    marginBottom: 8,
  },
  titleInput: {
    ...typography.title1,
    color: colors.brandDark,
    marginBottom: 16,
    padding: 0, // Remover padding por defecto en Android
  },
  progressWrapper: {
    marginTop: 8,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  progressText: {
    ...typography.small,
    color: colors.brandSlate,
  },
  totalText: {
    ...typography.bodyBold,
    color: colors.brandPrimary,
  },
  inputContainer: {
    paddingHorizontal: 24,
    paddingBottom: 16,
    backgroundColor: colors.brandBackground,
    borderBottomWidth: 1,
    borderColor: 'rgba(35, 44, 59, 0.15)',
  },
  listContent: {
    padding: 24,
    paddingBottom: 40,
  },
  emptyState: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    ...typography.bodyBold,
    color: colors.brandDark,
    marginBottom: 8,
  },
  emptySubText: {
    ...typography.body,
    color: colors.brandSlate,
  },
  footer: {
    padding: 24,
    backgroundColor: colors.brandBackground,
    borderTopWidth: 1,
    borderColor: 'rgba(35, 44, 59, 0.15)',
  },
});
