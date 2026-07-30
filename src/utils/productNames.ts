export const normalizeProductName = (name: string): string => {
  if (!name) return '';
  return name.trim().replace(/\s+/g, ' ');
};

export const getComparableName = (name: string): string => {
  return normalizeProductName(name).toLowerCase();
};
