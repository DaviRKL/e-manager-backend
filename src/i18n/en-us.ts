import type { TranslationDictionary } from './types';

export const enUs = {
  ROUTE_NOT_FOUND: 'Route not found.',
  VALIDATION_ERROR: 'Invalid input data.',
  INVALID_ID: 'Invalid identifier.',
  DUPLICATE_SKU: 'A product with this SKU already exists.',
  DUPLICATE_KEY: 'Duplicate record conflict.',
  PRODUCT_NOT_FOUND: 'Product not found.',
  INVALID_JSON: 'Invalid JSON request body.',
  INTERNAL_SERVER_ERROR: 'Internal server error.',
} as const satisfies TranslationDictionary;
