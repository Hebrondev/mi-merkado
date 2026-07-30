import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { GroceryState, GroceryList, GroceryItem } from '../types/grocery';
import { groceryStorage, GROCERY_STORE_KEY } from '../storage/groceryStorage';
import { getNowISO } from '../utils/dates';
import { generateId } from '../utils/ids';
import { normalizeProductName } from '../utils/productNames';
import { migrateV1ToV2 } from './migrations';
import { DEFAULT_STORES } from '../constants/stores';

export interface GroceryStore extends GroceryState {
  // Actions
  setHasHydrated: (state: boolean) => void;
  createList: (title: string) => string;
  updateListTitle: (listId: string, title: string) => void;
  addItem: (listId: string, name: string, quantity?: number, unit?: string) => void;
  toggleItemCheck: (listId: string, itemId: string) => void;
  editItem: (listId: string, itemId: string, updates: Partial<Pick<GroceryItem, 'name' | 'quantity' | 'unit'>>) => void;
  deleteItem: (listId: string, itemId: string) => void;
  completeList: (listId: string) => void;
  duplicateList: (listId: string, newTitle: string) => string | undefined;
  deleteList: (listId: string) => void;
  
  // New Block A Actions
  setItemStore: (listId: string, itemId: string, storeName: string | null) => void;
  setItemPrice: (listId: string, itemId: string, priceCop: number | null) => void;
  addCustomStore: (storeName: string) => void;
}

export const useGroceryStore = create<GroceryStore>()(
  persist(
    (set, get) => ({
      schemaVersion: 2,
      lists: [],
      activeListId: null,
      hasHydrated: false,
      customStores: [],

      setHasHydrated: (state: boolean) => {
        set({ hasHydrated: state });
      },

      createList: (title: string) => {
        const now = getNowISO();
        const id = generateId();
        const newList: GroceryList = {
          id,
          title: title.trim(),
          status: 'active',
          createdAt: now,
          updatedAt: now,
          completedAt: null,
          items: [],
        };
        
        // Ensure only one active list. Clean up abandoned ones.
        set((state) => {
          const updatedLists = state.lists.filter(list => {
            if (list.status === 'active') {
              const hasChecked = list.items.some(i => i.isChecked);
              // Si la lista activa anterior no tiene ningún item comprado, la eliminamos para no ensuciar el historial
              if (!hasChecked) return false;
            }
            return true;
          }).map(list => 
            list.status === 'active' 
              ? { ...list, status: 'completed' as const, completedAt: now, updatedAt: now } 
              : list
          );
          
          return {
            lists: [...updatedLists, newList],
            activeListId: newList.id,
          };
        });

        return id;
      },

      updateListTitle: (listId: string, title: string) => {
        set((state) => ({
          lists: state.lists.map(list => 
            list.id === listId 
              ? { ...list, title: title.trim(), updatedAt: getNowISO() }
              : list
          )
        }));
      },

      addItem: (listId: string, name: string, quantity?: number, unit?: string) => {
        const normalizedName = normalizeProductName(name);
        if (!normalizedName) return;

        set((state) => {
          const now = getNowISO();
          return {
            lists: state.lists.map(list => {
              if (list.id !== listId) return list;
              
              const maxPosition = list.items.length > 0 
                ? Math.max(...list.items.map(i => i.position))
                : -1;
                
              const newItem: GroceryItem = {
                id: generateId(),
                name: normalizedName,
                quantity,
                unit,
                isChecked: false,
                createdAt: now,
                checkedAt: null,
                position: maxPosition + 1,
                storeName: null,
                priceCop: null,
              };

              return {
                ...list,
                items: [...list.items, newItem],
                updatedAt: now,
              };
            })
          };
        });
      },

      toggleItemCheck: (listId: string, itemId: string) => {
        set((state) => {
          const now = getNowISO();
          return {
            lists: state.lists.map(list => {
              if (list.id !== listId) return list;
              
              return {
                ...list,
                items: list.items.map(item => {
                  if (item.id !== itemId) return item;
                  const willCheck = !item.isChecked;
                  return {
                    ...item,
                    isChecked: willCheck,
                    checkedAt: willCheck ? now : null,
                  };
                }),
                updatedAt: now,
              };
            })
          };
        });
      },

      editItem: (listId: string, itemId: string, updates: Partial<Pick<GroceryItem, 'name' | 'quantity' | 'unit'>>) => {
        set((state) => {
          return {
            lists: state.lists.map(list => {
              if (list.id !== listId) return list;
              
              return {
                ...list,
                items: list.items.map(item => {
                  if (item.id !== itemId) return item;
                  return {
                    ...item,
                    ...updates,
                    name: updates.name ? normalizeProductName(updates.name) : item.name,
                  };
                }),
                updatedAt: getNowISO(),
              };
            })
          };
        });
      },

      deleteItem: (listId: string, itemId: string) => {
        set((state) => ({
          lists: state.lists.map(list => {
            if (list.id !== listId) return list;
            return {
              ...list,
              items: list.items.filter(item => item.id !== itemId),
              updatedAt: getNowISO(),
            };
          })
        }));
      },

      setItemStore: (listId: string, itemId: string, storeName: string | null) => {
        set((state) => ({
          lists: state.lists.map(list => {
            if (list.id !== listId) return list;
            return {
              ...list,
              items: list.items.map(item => {
                if (item.id !== itemId) return item;
                return { ...item, storeName };
              }),
              updatedAt: getNowISO(),
            };
          })
        }));
      },

      setItemPrice: (listId: string, itemId: string, priceCop: number | null) => {
        set((state) => ({
          lists: state.lists.map(list => {
            if (list.id !== listId) return list;
            return {
              ...list,
              items: list.items.map(item => {
                if (item.id !== itemId) return item;
                return { ...item, priceCop };
              }),
              updatedAt: getNowISO(),
            };
          })
        }));
      },

      addCustomStore: (storeName: string) => {
        const normalized = storeName.trim().replace(/\s+/g, ' ');
        if (!normalized) return;

        set((state) => {
          // Compare case-insensitively and diacritic-insensitively
          const normalizeForCompare = (s: string) => 
            s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
          
          const compareStr = normalizeForCompare(normalized);
          
          const existsInDefault = DEFAULT_STORES.some(s => normalizeForCompare(s) === compareStr);
          if (existsInDefault) return state;

          const existsInCustom = state.customStores.some(s => normalizeForCompare(s) === compareStr);
          if (existsInCustom) return state;

          return {
            customStores: [...state.customStores, normalized]
          };
        });
      },

      completeList: (listId: string) => {
        set((state) => {
          const now = getNowISO();
          return {
            lists: state.lists.map(list => {
              if (list.id !== listId) return list;
              return {
                ...list,
                status: 'completed' as const,
                completedAt: now,
                updatedAt: now,
              };
            }),
            activeListId: state.activeListId === listId ? null : state.activeListId,
          };
        });
      },

      duplicateList: (listId: string, newTitle: string) => {
        let newListId: string | undefined;
        set((state) => {
          const listToDuplicate = state.lists.find(l => l.id === listId);
          if (!listToDuplicate) return state;

          const now = getNowISO();
          const duplicatedItems: GroceryItem[] = listToDuplicate.items.map(item => ({
            ...item,
            id: generateId(),
            isChecked: false,
            checkedAt: null,
            createdAt: now,
            priceCop: null, // Reset price on duplicate
            // Keep storeName
          }));

          newListId = generateId();
          const newList: GroceryList = {
            id: newListId,
            title: newTitle.trim(),
            status: 'active',
            createdAt: now,
            updatedAt: now,
            completedAt: null,
            items: duplicatedItems,
          };

          // Mark previous active list as completed or delete it if abandoned
          const updatedLists = state.lists.filter(list => {
            if (list.status === 'active') {
              const hasChecked = list.items.some(i => i.isChecked);
              // Si la lista activa anterior no tiene ningún item comprado, la eliminamos para no ensuciar el historial
              if (!hasChecked) return false;
            }
            return true;
          }).map(list => 
            list.status === 'active' 
              ? { ...list, status: 'completed' as const, completedAt: now, updatedAt: now } 
              : list
          );

          return {
            lists: [...updatedLists, newList],
            activeListId: newListId,
          };
        });
        return newListId;
      },

      deleteList: (listId: string) => {
        set((state) => ({
          lists: state.lists.filter(l => l.id !== listId),
          activeListId: state.activeListId === listId ? null : state.activeListId,
        }));
      },
    }),
    {
      name: GROCERY_STORE_KEY,
      storage: groceryStorage,
      version: 2, // Bumped to 2 to trigger migration
      migrate: (persistedState: unknown, version: number) => {
        if (version === 1) {
          return migrateV1ToV2(persistedState) as any;
        }
        return persistedState as any;
      },
      partialize: (state) => ({
        schemaVersion: state.schemaVersion,
        lists: state.lists,
        activeListId: state.activeListId,
        customStores: state.customStores,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setHasHydrated(true);
        }
      },
    }
  )
);

// Helper selector to get sorted items
export const selectSortedItems = (list: GroceryList | undefined): GroceryItem[] => {
  if (!list) return [];
  return [...list.items].sort((a, b) => {
    // Both same check status: sort by position
    if (a.isChecked === b.isChecked) {
      return a.position - b.position;
    }
    // Unchecked items first
    return a.isChecked ? 1 : -1;
  });
};
