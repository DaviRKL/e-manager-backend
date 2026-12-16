import mongoose from 'mongoose';
import { z } from 'zod';

const emptyStringToUndefined = (value: unknown): unknown =>
  value === '' ? undefined : value;

export const productBodySchema = z.object({
  sku: z
    .string({ error: 'PRODUCT_SKU_REQUIRED' })
    .trim()
    .min(1, 'PRODUCT_SKU_REQUIRED')
    .transform((value) => value.toUpperCase()),
  name: z
    .string({ error: 'PRODUCT_NAME_MIN' })
    .trim()
    .min(3, 'PRODUCT_NAME_MIN'),
  category: z
    .string({ error: 'PRODUCT_CATEGORY_REQUIRED' })
    .trim()
    .min(1, 'PRODUCT_CATEGORY_REQUIRED'),
  price: z
    .number({ error: 'PRODUCT_PRICE_POSITIVE' })
    .finite('PRODUCT_PRICE_POSITIVE')
    .positive('PRODUCT_PRICE_POSITIVE'),
  quantity: z
    .number({ error: 'PRODUCT_QUANTITY_INT' })
    .int('PRODUCT_QUANTITY_INT')
    .min(0, 'PRODUCT_QUANTITY_MIN'),
  minStock: z
    .number({ error: 'PRODUCT_MIN_STOCK_INT' })
    .int('PRODUCT_MIN_STOCK_INT')
    .min(0, 'PRODUCT_MIN_STOCK_MIN')
    .default(5),
});

export const createProductSchema = productBodySchema;
export const updateProductSchema = productBodySchema;

export const productIdParamsSchema = z.object({
  id: z
    .string()
    .trim()
    .refine(
      (value) => /^[0-9a-fA-F]{24}$/.test(value) && mongoose.Types.ObjectId.isValid(value),
      'INVALID_PRODUCT_ID',
    ),
});

const paginationPageSchema = z.preprocess(
  (value) => (value === '' || value === undefined ? 1 : value),
  z.coerce.number().int('INVALID_QUERY_PAGINATION').min(1, 'INVALID_QUERY_PAGINATION'),
);

const paginationLimitSchema = z.preprocess(
  (value) => (value === '' || value === undefined ? 10 : value),
  z.coerce
    .number()
    .int('INVALID_QUERY_PAGINATION')
    .min(1, 'INVALID_QUERY_PAGINATION')
    .max(100, 'INVALID_QUERY_PAGINATION'),
);

export const listProductsQuerySchema = z.object({
  page: paginationPageSchema,
  limit: paginationLimitSchema,
  search: z.string().trim().optional(),
  category: z.string().trim().optional(),
  lowStock: z.preprocess(
    emptyStringToUndefined,
    z
      .enum(['true', 'false'])
      .transform((value) => value === 'true')
      .optional(),
  ),
});

export const lowStockQuerySchema = z.object({
  page: paginationPageSchema,
  limit: paginationLimitSchema,
});

export const mostExpensiveProductsQuerySchema = z.object({
  limit: z.coerce
    .number()
    .int('INVALID_QUERY_PAGINATION')
    .min(1, 'INVALID_QUERY_PAGINATION')
    .max(50, 'INVALID_QUERY_PAGINATION')
    .default(10),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ProductIdParams = z.infer<typeof productIdParamsSchema>;
export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;
export type LowStockQuery = z.infer<typeof lowStockQuerySchema>;
export type MostExpensiveProductsQuery = z.infer<typeof mostExpensiveProductsQuerySchema>;
