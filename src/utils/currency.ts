import { GroceryItem } from '../types/grocery';

export const formatCop = (value: number | null | undefined): string => {
  if (value === null || value === undefined || isNaN(value)) {
    return '';
  }

  try {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
      minimumFractionDigits: 0,
    }).format(value);
  } catch (error) {
    // Fallback if Intl is not supported perfectly in current JS engine
    return '$ ' + value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }
};
