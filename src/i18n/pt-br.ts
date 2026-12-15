import type { TranslationDictionary } from './types';

export const ptBr = {
  ROUTE_NOT_FOUND: 'Rota não encontrada.',
  VALIDATION_ERROR: 'Dados de entrada inválidos.',
  INVALID_ID: 'Identificador inválido.',
  INVALID_PRODUCT_ID: 'ID de produto inválido.',
  DUPLICATE_SKU: 'Já existe um produto cadastrado com este SKU.',
  DUPLICATE_KEY: 'Conflito de registro duplicado.',
  PRODUCT_NOT_FOUND: 'Produto não encontrado.',
  PRODUCT_SKU_REQUIRED: 'O SKU é obrigatório.',
  PRODUCT_NAME_MIN: 'O nome deve ter no mínimo 3 caracteres.',
  PRODUCT_CATEGORY_REQUIRED: 'A categoria é obrigatória.',
  PRODUCT_PRICE_POSITIVE: 'O preço deve ser maior que zero.',
  PRODUCT_QUANTITY_INT: 'A quantidade deve ser um número inteiro.',
  PRODUCT_QUANTITY_MIN: 'A quantidade deve ser maior ou igual a zero.',
  PRODUCT_MIN_STOCK_INT: 'O estoque mínimo deve ser um número inteiro.',
  PRODUCT_MIN_STOCK_MIN: 'O estoque mínimo deve ser maior ou igual a zero.',
  INVALID_QUERY_PAGINATION: 'Parâmetros de paginação inválidos.',
  INVALID_JSON: 'Corpo da requisição JSON inválido.',
  INTERNAL_SERVER_ERROR: 'Erro interno do servidor.',
} as const satisfies TranslationDictionary;
