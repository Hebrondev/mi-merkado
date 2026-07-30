export type GroceryItem = {
  id: string;
  name: string;
  quantity?: number;
  unit?: string;
  isChecked: boolean;
  createdAt: string;
  checkedAt: string | null;
  position: number;
  storeName: string | null;
  priceCop: number | null;
};

export type GroceryList = {
  id: string;
  title: string;
  status: 'active' | 'completed';
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  items: GroceryItem[];
};

export type GroceryState = {
  schemaVersion: number;
  lists: GroceryList[];
  activeListId: string | null;
  hasHydrated: boolean;
  customStores: string[];
};
