import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  Alert
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGroceryStore, selectSortedItems } from '@/store/useGroceryStore';
import { calculatePurchasedTotal } from '@/utils/groceryTotals';
import { formatCop } from '@/utils/currency';
import { ListItem } from '@/components/grocery/ListItem';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { ScreenState } from '@/components/ui/ScreenState';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';
import { toLocalUIFormat, getNowISO } from '@/utils/dates';

export default function HistoryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const list = useGroceryStore((state) => state.lists.find(l => l.id === id));
  const duplicateList = useGroceryStore((state) => state.duplicateList);
  const deleteList = useGroceryStore((state) => state.deleteList);

  if (!list) {
    return (
      <ScreenState 
        variant="error" 
        title="Lista no encontrada" 
        message="Esta lista del historial ya no existe." 
      />
    );
  }

  const items = selectSortedItems(list);
  const totalItems = items.length;
  const completedItems = items.filter(i => i.isChecked).length;
  const localDate = toLocalUIFormat(list.completedAt || getNowISO());

  const handleDuplicate = () => {
    // Navigate straight to the active list logic
    const newTitle = `Mercado del ${toLocalUIFormat(getNowISO())}`;
    const newId = duplicateList(list.id, newTitle);
    
    // Redirect explicitly to the newly created active list
    if (newId) {
      router.replace(`/list/${newId}`);
    } else {
      router.replace('/');
    }
  };

  const handleDelete = () => {
    Alert.alert(
      '¿Eliminar del historial?',
      'Esta acción no se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Eliminar', 
          style: 'destructive',
          onPress: () => {
            deleteList(list.id);
            router.back();
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Button 
          variant="ghost" 
          title="← Volver al historial" 
          onPress={() => router.back()} 
          style={styles.backButton}
        />
        
        <Text style={styles.title}>{list.title}</Text>
        <Text style={styles.subtitle}>Completado el {localDate}</Text>

        <View style={styles.progressWrapper}>
          <ProgressBar total={totalItems} completed={completedItems} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
            <Text style={styles.progressText}>
              {completedItems} de {totalItems} comprados
            </Text>
            <Text style={{ ...typography.bodyBold, color: colors.brandPrimary }}>
              Total: {formatCop(calculatePurchasedTotal(list.items))}
            </Text>
          </View>
        </View>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <ListItem 
            item={item} 
            readOnly={true}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>Esta lista no tenía productos.</Text>
          </View>
        }
      />

      <View style={styles.footer}>
        <Button 
          title="Duplicar para hoy" 
          onPress={handleDuplicate} 
          style={styles.duplicateButton}
        />
        <Button 
          variant="secondary"
          title="Eliminar del historial" 
          onPress={handleDelete} 
          style={styles.deleteButton}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.brandBackground,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
    backgroundColor: colors.brandBackground,
    borderBottomWidth: 1,
    borderColor: 'rgba(35, 44, 59, 0.15)',
  },
  backButton: {
    alignSelf: 'flex-start',
    minHeight: 44,
    paddingHorizontal: 0,
    marginBottom: 8,
  },
  title: {
    ...typography.title1,
    color: colors.brandDark,
  },
  subtitle: {
    ...typography.body,
    color: colors.brandSlate,
    marginTop: 4,
    marginBottom: 16,
  },
  progressWrapper: {
    marginTop: 8,
  },
  progressText: {
    ...typography.small,
    color: colors.brandSlate,
    marginTop: 8,
  },
  listContent: {
    padding: 24,
    paddingBottom: 40,
  },
  readOnlyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(35, 44, 59, 0.15)',
    padding: 16,
    minHeight: 52,
  },
  readOnlyItemChecked: {
    opacity: 0.6,
    backgroundColor: colors.brandBackground,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.brandSlate,
    marginRight: 16,
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.5, // Visual hint that it's disabled
  },
  checkboxChecked: {
    backgroundColor: colors.success,
    borderColor: colors.success,
    opacity: 0.8,
  },
  checkmark: {
    color: colors.white,
    fontSize: 14,
    fontWeight: 'bold',
  },
  itemName: {
    ...typography.body,
    color: colors.brandDark,
    flex: 1,
  },
  itemNameChecked: {
    textDecorationLine: 'line-through',
    color: colors.brandSlate,
  },
  emptyState: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    ...typography.body,
    color: colors.brandSlate,
  },
  footer: {
    padding: 24,
    backgroundColor: colors.brandBackground,
    borderTopWidth: 1,
    borderColor: 'rgba(35, 44, 59, 0.15)',
    gap: 12,
  },
  duplicateButton: {
    // Primary button style by default
  },
  deleteButton: {
    // Will use secondary style but maybe custom color in the future if needed
  },
});
