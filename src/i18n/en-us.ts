import type { TranslationDictionary } from './types';

export const enUs = {
  ROUTE_NOT_FOUND: 'Route not found.',
  VALIDATION_ERROR: 'Invalid input data.',
  INVALID_ID: 'Invalid identifier.',
  INVALID_PRODUCT_ID: 'Invalid product ID format.',
  DUPLICATE_SKU: 'A product with this SKU already exists.',
  DUPLICATE_KEY: 'Duplicate record conflict.',
  PRODUCT_NOT_FOUND: 'Product not found.',
  PRODUCT_SKU_REQUIRED: 'SKU is required.',
  PRODUCT_NAME_MIN: 'Name must be at least 3 characters long.',
  PRODUCT_CATEGORY_REQUIRED: 'Category is required.',
  PRODUCT_PRICE_POSITIVE: 'Price must be greater than zero.',
  PRODUCT_QUANTITY_INT: 'Quantity must be an integer.',
  PRODUCT_QUANTITY_MIN: 'Quantity must be greater than or equal to zero.',
  PRODUCT_MIN_STOCK_INT: 'Minimum stock must be an integer.',
  PRODUCT_MIN_STOCK_MIN: 'Minimum stock must be greater than or equal to zero.',
  INVALID_QUERY_PAGINATION: 'Invalid pagination parameters.',
  INVALID_JSON: 'Invalid JSON request body.',
  INTERNAL_SERVER_ERROR: 'Internal server error.',
} as const satisfies TranslationDictionary;
