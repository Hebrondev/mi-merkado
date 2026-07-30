import { GroceryItem } from '../types/grocery';

export const calculatePurchasedTotal = (items: GroceryItem[]): number => {
  return items.reduce((total, item) => {
    if (item.isChecked && typeof item.priceCop === 'number' && item.priceCop > 0) {
      return total + item.priceCop;
    }
    return total;
  }, 0);
};

export const countPurchasedItemsWithoutPrice = (items: GroceryItem[]): number => {
  return items.reduce((count, item) => {
    if (item.isChecked && (item.priceCop === null || item.priceCop <= 0 || isNaN(item.priceCop))) {
      return count + 1;
    }
    return count;
  }, 0);
};
