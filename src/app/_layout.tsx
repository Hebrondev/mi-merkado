import 'react-native-reanimated';
import { Stack } from 'expo-router';

export default function Layout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Mi MerKado' }} />
    </Stack>
  );
}
