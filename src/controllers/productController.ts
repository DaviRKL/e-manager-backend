import type { NextFunction, Request, Response } from 'express';
import {
  createProductSchema,
  listProductsQuerySchema,
  lowStockQuerySchema,
  mostExpensiveProductsQuerySchema,
  productIdParamsSchema,
  updateProductSchema,
} from '../schemas/productSchema';
import * as productService from '../services/productService';

/**
 * Handles `POST /products`.
 */
export async function createProduct(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const input = createProductSchema.parse(req.body);
    const product = await productService.createProduct(input);
    res.status(201).json(product);
  } catch (error: unknown) {
    next(error);
  }
}

/**
 * Handles `GET /products`.
 */
export async function listProducts(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const query = listProductsQuerySchema.parse(req.query);
    const result = await productService.listProducts(query);
    res.status(200).json(result);
  } catch (error: unknown) {
    next(error);
  }
}

/**
 * Handles `GET /products/low-stock`.
 */
export async function listLowStockProducts(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const query = lowStockQuerySchema.parse(req.query);
    const result = await productService.listLowStockProducts(query);
    res.status(200).json(result);
  } catch (error: unknown) {
    next(error);
  }
}

/**
 * Handles `GET /products/most-expensive`.
 */
export async function listMostExpensiveProducts(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const query = mostExpensiveProductsQuerySchema.parse(req.query);
    const products = await productService.listMostExpensiveProducts(query);
    res.status(200).json(products);
  } catch (error: unknown) {
    next(error);
  }
}

/**
 * Handles `GET /products/:id`.
 */
export async function getProductById(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = productIdParamsSchema.parse(req.params);
    const product = await productService.getProductById(id);
    res.status(200).json(product);
  } catch (error: unknown) {
    next(error);
  }
}

/**
 * Handles `PUT /products/:id`.
 */
export async function updateProduct(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = productIdParamsSchema.parse(req.params);
    const input = updateProductSchema.parse(req.body);
    const product = await productService.updateProduct(id, input);
    res.status(200).json(product);
  } catch (error: unknown) {
    next(error);
  }
}

/**
 * Handles `DELETE /products/:id`.
 */
export async function deleteProduct(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = productIdParamsSchema.parse(req.params);
    await productService.deleteProduct(id);
    res.status(204).send();
  } catch (error: unknown) {
    next(error);
  }
}
