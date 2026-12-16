import mongoose, { type QueryFilter } from 'mongoose';
import { type IProduct, Product, type ProductDocument } from '../models/Product';
import type {
  CreateProductInput,
  ListProductsQuery,
  LowStockQuery,
  MostExpensiveProductsQuery,
  UpdateProductInput,
} from '../schemas/productSchema';
import { AppError } from '../utils/AppError';

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedProducts {
  data: ProductDocument[];
  meta: PaginationMeta;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function assertValidObjectId(id: string): void {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(400, 'INVALID_ID');
  }
}

/**
 * Creates a new product after ensuring SKU uniqueness (RN2, RN6).
 */
export async function createProduct(input: CreateProductInput): Promise<ProductDocument> {
  const existing = await Product.findOne({ sku: input.sku });
  if (existing) {
    throw new AppError(409, 'DUPLICATE_SKU');
  }

  return Product.create(input);
}

/**
 * Lists products with pagination, search, category, and low-stock filtering.
 */
export async function listProducts(query: ListProductsQuery): Promise<PaginatedProducts> {
  const { page, limit, search, category, lowStock } = query;
  const filter: QueryFilter<IProduct> = {};

  if (search && search.length > 0) {
    const searchRegex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: searchRegex }, { sku: searchRegex }];
  }

  if (category && category.length > 0) {
    filter.category = new RegExp(`^${escapeRegex(category)}$`, 'i');
  }

  if (lowStock === true) {
    filter.$expr = { $lte: ['$quantity', '$minStock'] };
  }

  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    data,
    meta: {
      total,
      page,
      limit,
      totalPages,
    },
  };
}

/**
 * Lists products whose quantity is less than or equal to their minimum stock (RN5).
 */
export async function listLowStockProducts(query: LowStockQuery): Promise<PaginatedProducts> {
  return listProducts({
    page: query.page,
    limit: query.limit,
    lowStock: true,
  });
}

/**
 * Lists the most expensive products, with the most recently created first for equal prices.
 */
export async function listMostExpensiveProducts(
  query: MostExpensiveProductsQuery,
): Promise<ProductDocument[]> {
  return Product.find().sort({ price: -1, createdAt: -1 }).limit(query.limit);
}

/**
 * Fetches a single product by MongoDB ObjectId.
 */
export async function getProductById(id: string): Promise<ProductDocument> {
  assertValidObjectId(id);

  const product = await Product.findById(id);
  if (!product) {
    throw new AppError(404, 'PRODUCT_NOT_FOUND');
  }

  return product;
}

/**
 * Performs a full update of a product while preserving SKU uniqueness.
 */
export async function updateProduct(
  id: string,
  input: UpdateProductInput,
): Promise<ProductDocument> {
  assertValidObjectId(id);

  const product = await Product.findById(id);
  if (!product) {
    throw new AppError(404, 'PRODUCT_NOT_FOUND');
  }

  const duplicateSku = await Product.findOne({
    sku: input.sku,
    _id: { $ne: id },
  });
  if (duplicateSku) {
    throw new AppError(409, 'DUPLICATE_SKU');
  }

  product.sku = input.sku;
  product.name = input.name;
  product.category = input.category;
  product.price = input.price;
  product.quantity = input.quantity;
  product.minStock = input.minStock;

  return product.save();
}

/**
 * Deletes a product by MongoDB ObjectId.
 */
export async function deleteProduct(id: string): Promise<void> {
  assertValidObjectId(id);

  const deleted = await Product.findByIdAndDelete(id);
  if (!deleted) {
    throw new AppError(404, 'PRODUCT_NOT_FOUND');
  }
}
