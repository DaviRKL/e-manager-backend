import type { TranslationDictionary } from './types';

export const ptBr = {
  ROUTE_NOT_FOUND: 'Rota não encontrada.',
  VALIDATION_ERROR: 'Dados de entrada inválidos.',
  INVALID_ID: 'Identificador inválido.',
  DUPLICATE_SKU: 'Já existe um produto cadastrado com este SKU.',
  DUPLICATE_KEY: 'Conflito de registro duplicado.',
  PRODUCT_NOT_FOUND: 'Produto não encontrado.',
  INVALID_JSON: 'Corpo da requisição JSON inválido.',
  INTERNAL_SERVER_ERROR: 'Erro interno do servidor.',
} as const satisfies TranslationDictionary;
