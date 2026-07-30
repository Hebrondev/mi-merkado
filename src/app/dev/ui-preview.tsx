import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { ScreenState } from '@/components/ui/ScreenState';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

export default function TestScreen() {
  const [showState, setShowState] = useState<'loading' | 'empty' | 'error' | null>(null);

  if (showState) {
    return (
      <View style={{ flex: 1 }}>
        <ScreenState 
          variant={showState} 
          title={showState === 'empty' ? 'No hay productos' : showState === 'error' ? 'Ocurrió un error' : 'Cargando...'}
          message={showState === 'empty' ? 'Empieza a agregar productos a tu lista.' : undefined}
        />
        <Button 
          title="Volver" 
          onPress={() => setShowState(null)} 
          style={{ margin: 16 }} 
          variant="secondary"
        />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={[typography.title1, styles.sectionTitle]}>Prueba Componentes UI</Text>
        
        <Card style={styles.cardSection}>
          <Text style={[typography.title2, { marginBottom: 16 }]}>Botones</Text>
          <View style={styles.row}>
            <Button title="Primary" onPress={() => {}} style={styles.buttonFlex} />
            <Button title="Secondary" onPress={() => {}} variant="secondary" style={styles.buttonFlex} />
          </View>
          <View style={styles.row}>
            <Button title="Danger" onPress={() => {}} variant="danger" style={styles.buttonFlex} />
            <Button title="Ghost" onPress={() => {}} variant="ghost" style={styles.buttonFlex} />
          </View>
          <View style={styles.row}>
            <Button title="Disabled" onPress={() => {}} disabled style={styles.buttonFlex} />
            <Button title="Loading" onPress={() => {}} loading style={styles.buttonFlex} />
          </View>
        </Card>

        <Card style={styles.cardSection}>
          <Text style={[typography.title2, { marginBottom: 16 }]}>Entradas de Texto</Text>
          <Input placeholder="Agrega un producto..." style={{ marginBottom: 16 }} />
          <Input placeholder="Con error..." error="Campo requerido" />
        </Card>

        <Card style={styles.cardSection}>
          <Text style={[typography.title2, { marginBottom: 16 }]}>Barra de Progreso</Text>
          <Text style={[typography.small, { marginBottom: 8 }]}>0 de 0 (NaN test)</Text>
          <ProgressBar total={0} completed={0} />
          <View style={{ height: 16 }} />
          <Text style={[typography.small, { marginBottom: 8 }]}>4 de 12 completados</Text>
          <ProgressBar total={12} completed={4} />
          <View style={{ height: 16 }} />
          <Text style={[typography.small, { marginBottom: 8 }]}>12 de 12 completados</Text>
          <ProgressBar total={12} completed={12} />
        </Card>

        <Card style={styles.cardSection}>
          <Text style={[typography.title2, { marginBottom: 16 }]}>Estados de Pantalla</Text>
          <Button title="Ver Estado Loading" onPress={() => setShowState('loading')} style={{ marginBottom: 8 }} />
          <Button title="Ver Estado Empty" onPress={() => setShowState('empty')} style={{ marginBottom: 8 }} />
          <Button title="Ver Estado Error" onPress={() => setShowState('error')} variant="danger" />
        </Card>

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
    padding: 16,
    paddingBottom: 40,
  },
  sectionTitle: {
    marginBottom: 24,
    color: colors.brandDark,
  },
  cardSection: {
    marginBottom: 24,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  buttonFlex: {
    flex: 1,
  },
});
