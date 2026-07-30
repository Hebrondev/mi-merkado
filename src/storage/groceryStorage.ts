import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage } from 'zustand/middleware';

export const GROCERY_STORE_KEY = '@mi-merkado/grocery-store';

export const groceryStorage = createJSONStorage(() => AsyncStorage);
