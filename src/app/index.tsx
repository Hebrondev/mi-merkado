import React from 'react';
import { View, StyleSheet, ScrollView, Text, Pressable, Image, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useGroceryStore } from '@/store/useGroceryStore';
import { ScreenState } from '@/components/ui/ScreenState';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';
import { getNowISO, toLocalUIFormat } from '@/utils/dates';

export default function DashboardScreen() {
  const router = useRouter();

  // Selectors to prevent unnecessary re-renders
  const hasHydrated = useGroceryStore((state) => state.hasHydrated);
  const activeListId = useGroceryStore((state) => state.activeListId);
  const lists = useGroceryStore((state) => state.lists);
  const createList = useGroceryStore((state) => state.createList);

  if (!hasHydrated) {
    return <ScreenState variant="loading" />;
  }

  // Find active list safely
  const activeList = activeListId ? lists.find((l) => l.id === activeListId && l.status === 'active') : null;

  // Process completed lists
  const completedLists = lists
    .filter((l) => l.status === 'completed' && l.completedAt)
    .sort((a, b) => new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime());
    
  const recentLists = completedLists.slice(0, 3);

  const handleCreateList = () => {
    // Generate default title based on local date
    const localDate = toLocalUIFormat(getNowISO());
    const title = `Mercado del ${localDate}`;
    
    // createList now returns the generated ID
    const newId = createList(title);
    
    // Navigate to the newly created list
    router.push(`/list/${newId}`);
  };

  const handleContinueList = () => {
    if (activeListId) {
      router.push(`/list/${activeListId}`);
    }
  };

  const calculateProgress = (list: any) => {
    const total = list.items.length;
    const completed = list.items.filter((item: any) => item.isChecked).length;
    return { total, completed };
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Image 
            source={require('../../assets/images/logo.png')} 
            style={styles.logo}
            resizeMode="contain"
            accessibilityLabel="Mi MerKado Logo"
          />
          <Text style={styles.title}>¿Qué necesitas comprar hoy?</Text>
        </View>

        {activeList ? (
          <Animated.View entering={FadeInDown.springify().mass(0.5)}>
            <Card style={styles.activeListCard}>
              <Text style={styles.cardTitle} numberOfLines={1}>{activeList.title}</Text>
            
            <View style={styles.progressContainer}>
              <ProgressBar 
                total={calculateProgress(activeList).total} 
                completed={calculateProgress(activeList).completed} 
              />
              <Text style={styles.progressText}>
                {calculateProgress(activeList).completed} de {calculateProgress(activeList).total} comprados
              </Text>
            </View>

            <Button 
              title="Continuar mercado" 
              onPress={handleContinueList} 
            />
            </Card>
          </Animated.View>
        ) : (
          <View style={styles.emptyActiveState}>
            <Button 
              title="Crear nueva lista" 
              onPress={handleCreateList} 
            />
          </View>
        )}

        <View style={styles.recentSection}>
          <Text style={styles.sectionTitle}>Compras recientes</Text>

          {recentLists.length > 0 ? (
            <View style={styles.recentListContainer}>
              {recentLists.map((list, index) => {
                const { total, completed } = calculateProgress(list);
                const isFullyCompleted = total > 0 && completed === total;
                const localDate = toLocalUIFormat(list.completedAt!);

                return (
                  <Animated.View 
                    key={list.id} 
                    entering={FadeInDown.delay(index * 100).springify().mass(0.5)}
                  >
                    <Pressable 
                      onPress={() => router.push(`/history/${list.id}`)}
                      style={({ pressed }) => [
                        styles.historyCard,
                        pressed && { opacity: 0.7 }
                      ]}
                    >
                      <View style={styles.historyCardContent}>
                        <View style={styles.historyCardHeader}>
                          <Text style={styles.historyCardTitle} numberOfLines={1}>{list.title}</Text>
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
                  </Animated.View>
                );
              })}
              
              <Button 
                variant="ghost" 
                title="Ver todo el historial" 
                onPress={() => router.push('/history')} 
                style={styles.viewAllButton}
              />
            </View>
          ) : (
            <View style={styles.emptyHistoryState}>
              <Text style={styles.emptyHistoryText}>Aún no tienes listas recientes.</Text>
            </View>
          )}
        </View>

        <Pressable 
          style={({ pressed }) => [styles.footerLink, pressed && { opacity: 0.5 }]}
          onPress={() => Linking.openURL('https://github.com/Hebrondev')}
          accessibilityRole="link"
          accessibilityLabel="By Hebrondev. Abrir en Github"
        >
          <Text style={styles.footerLinkText}>By Hebrondev</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.brandBackground,
  },
  container: {
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 32,
    alignItems: 'flex-start',
  },
  logo: {
    height: 40,
    width: 274, // Based on 1206x176 ratio (6.85)
    marginBottom: 16,
    marginLeft: -4, // Slight adjustment if logo has internal padding, though usually not needed
  },
  title: {
    ...typography.title1,
    color: colors.brandDark,
  },
  activeListCard: {
    marginBottom: 32,
    padding: 20,
  },
  cardTitle: {
    ...typography.title2,
    color: colors.brandDark,
    marginBottom: 16,
  },
  progressContainer: {
    marginBottom: 24,
  },
  progressText: {
    ...typography.small,
    color: colors.brandSlate,
    marginTop: 8,
  },
  emptyActiveState: {
    marginBottom: 32,
    paddingVertical: 16,
  },
  recentSection: {
    marginTop: 16,
  },
  sectionTitle: {
    ...typography.title2,
    color: colors.brandDark,
    marginBottom: 16,
  },
  recentListContainer: {
    gap: 12,
  },
  historyCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    justifyContent: 'flex-start', // Override button center
    alignItems: 'stretch',
    minHeight: 0, // Override large touch target if needed, but keeping it flexible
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
    ...typography.bodyBold,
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
  viewAllButton: {
    marginTop: 8,
  },
  emptyHistoryState: {
    padding: 24,
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(35, 44, 59, 0.15)',
    borderStyle: 'dashed',
  },
  emptyHistoryText: {
    ...typography.body,
    color: colors.brandSlate,
  },
  footerLink: {
    alignItems: 'center',
    paddingVertical: 32,
    marginTop: 16,
  },
  footerLinkText: {
    ...typography.smallBold,
    color: colors.brandSlate,
  },
});
