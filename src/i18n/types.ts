export type Locale = 'pt-br' | 'en-us';

export type TranslationKey =
  | 'ROUTE_NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'INVALID_ID'
  | 'INVALID_PRODUCT_ID'
  | 'DUPLICATE_SKU'
  | 'DUPLICATE_KEY'
  | 'PRODUCT_NOT_FOUND'
  | 'PRODUCT_SKU_REQUIRED'
  | 'PRODUCT_NAME_MIN'
  | 'PRODUCT_CATEGORY_REQUIRED'
  | 'PRODUCT_PRICE_POSITIVE'
  | 'PRODUCT_QUANTITY_INT'
  | 'PRODUCT_QUANTITY_MIN'
  | 'PRODUCT_MIN_STOCK_INT'
  | 'PRODUCT_MIN_STOCK_MIN'
  | 'INVALID_QUERY_PAGINATION'
  | 'INVALID_JSON'
  | 'INTERNAL_SERVER_ERROR';

export type TranslationDictionary = Record<TranslationKey, string>;

export type Translator = (key: TranslationKey) => string;
