import { GroceryState } from '../types/grocery';

export const migrateV1ToV2 = (persistedState: unknown): GroceryState => {
  // Validate basic structure defensively
  if (!persistedState || typeof persistedState !== 'object') {
    return createEmptyStateV2();
  }

  const state = persistedState as Record<string, unknown>;
  
  // Safe extraction of V1 properties
  const oldLists = Array.isArray(state.lists) ? state.lists : [];
  const oldActiveListId = typeof state.activeListId === 'string' ? state.activeListId : null;
  const oldHasHydrated = typeof state.hasHydrated === 'boolean' ? state.hasHydrated : false;
  
  // Custom stores (might exist if already on v2 or partial migration)
  const oldCustomStores = Array.isArray(state.customStores) 
    ? state.customStores.filter(s => typeof s === 'string') 
    : [];

  const migratedLists = oldLists.map(list => {
    if (!list || typeof list !== 'object') return null;
    const l = list as Record<string, unknown>;

    const items = Array.isArray(l.items) ? l.items : [];
    
    const migratedItems = items.map(item => {
      if (!item || typeof item !== 'object') return null;
      const i = item as Record<string, unknown>;
      
      return {
        id: typeof i.id === 'string' ? i.id : 'unknown-id',
        name: typeof i.name === 'string' ? i.name : 'Unknown Item',
        quantity: typeof i.quantity === 'number' ? i.quantity : undefined,
        unit: typeof i.unit === 'string' ? i.unit : undefined,
        isChecked: typeof i.isChecked === 'boolean' ? i.isChecked : false,
        createdAt: typeof i.createdAt === 'string' ? i.createdAt : new Date().toISOString(),
        checkedAt: typeof i.checkedAt === 'string' ? i.checkedAt : null,
        position: typeof i.position === 'number' ? i.position : 0,
        // Add v2 fields
        storeName: typeof i.storeName === 'string' ? i.storeName : null,
        priceCop: typeof i.priceCop === 'number' ? i.priceCop : null,
      };
    }).filter(i => i !== null);

    return {
      id: typeof l.id === 'string' ? l.id : 'unknown-list-id',
      title: typeof l.title === 'string' ? l.title : 'Unknown List',
      status: l.status === 'completed' ? 'completed' : 'active',
      createdAt: typeof l.createdAt === 'string' ? l.createdAt : new Date().toISOString(),
      updatedAt: typeof l.updatedAt === 'string' ? l.updatedAt : new Date().toISOString(),
      completedAt: typeof l.completedAt === 'string' ? l.completedAt : null,
      items: migratedItems,
    };
  }).filter(l => l !== null);

  return {
    schemaVersion: 2,
    lists: migratedLists as any,
    activeListId: oldActiveListId,
    hasHydrated: oldHasHydrated,
    customStores: oldCustomStores as string[],
  };
};

const createEmptyStateV2 = (): GroceryState => ({
  schemaVersion: 2,
  lists: [],
  activeListId: null,
  hasHydrated: false,
  customStores: [],
});
