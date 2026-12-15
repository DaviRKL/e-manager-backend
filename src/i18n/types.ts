export type Locale = 'pt-br' | 'en-us';

export type TranslationKey =
  | 'ROUTE_NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'INVALID_ID'
  | 'DUPLICATE_SKU'
  | 'DUPLICATE_KEY'
  | 'PRODUCT_NOT_FOUND'
  | 'INVALID_JSON'
  | 'INTERNAL_SERVER_ERROR';

export type TranslationDictionary = Record<TranslationKey, string>;

export type Translator = (key: TranslationKey) => string;
