import React from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useGroceryStore } from '@/store/useGroceryStore';
import { ScreenState } from '@/components/ui/ScreenState';
import { Button } from '@/components/ui/Button';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';
import { toLocalUIFormat } from '@/utils/dates';

export default function HistoryIndexScreen() {
  const router = useRouter();
  
  // Get all lists and then process them outside the selector to prevent infinite loops
  const allLists = useGroceryStore((state) => state.lists);
  
  const completedLists = React.useMemo(() => {
    return allLists
      .filter(l => l.status === 'completed' && l.completedAt)
      .sort((a, b) => new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime());
  }, [allLists]);

  const calculateProgress = (list: any) => {
    const total = list.items.length;
    const completed = list.items.filter((item: any) => item.isChecked).length;
    return { total, completed };
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Button 
          variant="ghost" 
          title="← Volver al inicio" 
          onPress={() => router.back()} 
          style={styles.backButton}
        />
        <Text style={styles.title}>Historial de compras</Text>
      </View>

      <FlatList
        data={completedLists}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const { total, completed } = calculateProgress(item);
          const isFullyCompleted = total > 0 && completed === total;
          const localDate = toLocalUIFormat(item.completedAt!);

          return (
            <Pressable 
              onPress={() => router.push(`/history/${item.id}`)}
              style={({ pressed }) => [
                styles.historyCard,
                pressed && { opacity: 0.7 }
              ]}
            >
              <View style={styles.historyCardContent}>
                <View style={styles.historyCardHeader}>
                  <Text style={styles.historyCardTitle} numberOfLines={1}>{item.title}</Text>
                  <Text style={styles.historyCardDate}>{localDate}</Text>
                </View>
                
                <View style={styles.historyCardFooter}>
                  <Text style={styles.historyCardProgress}>
                    {completed} de {total} comprados
                  </Text>
                  <Text style={[
                    styles.historyCardStatus, 
                    isFullyCompleted ? styles.statusComplete : styles.statusPartial
                  ]}>
                    {isFullyCompleted ? 'Completa' : 'Parcial'}
                  </Text>
                </View>
              </View>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <ScreenState 
              variant="empty" 
              title="No hay compras previas" 
              message="Cuando finalices una lista de mercado, aparecerá aquí." 
            />
          </View>
        }
      />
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
  listContent: {
    padding: 24,
    paddingTop: 0,
    paddingBottom: 40,
    gap: 16,
  },
  emptyContainer: {
    marginTop: 40,
  },
  historyCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(35, 44, 59, 0.15)',
  },
  historyCardContent: {
    flex: 1,
  },
  historyCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  historyCardTitle: {
    ...typography.title2,
    fontSize: 18,
    color: colors.brandDark,
    flex: 1,
    marginRight: 16,
  },
  historyCardDate: {
    ...typography.small,
    color: colors.brandSlate,
  },
  historyCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historyCardProgress: {
    ...typography.small,
    color: colors.brandSlate,
  },
  historyCardStatus: {
    ...typography.smallBold,
  },
  statusComplete: {
    color: colors.success,
  },
  statusPartial: {
    color: colors.brandPrimary,
  },
});
