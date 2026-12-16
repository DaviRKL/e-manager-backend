import { Router } from 'express';
import * as productController from '../controllers/productController';
import { validateRequest } from '../middlewares/validateRequest';
import {
  createProductSchema,
  listProductsQuerySchema,
  lowStockQuerySchema,
  mostExpensiveProductsQuerySchema,
  productIdParamsSchema,
  updateProductSchema,
} from '../schemas/productSchema';

const productRoutes = Router();

/**
 * @openapi
 * /products:
 *   post:
 *     summary: Create a new product
 *     tags: [Products]
 *     responses:
 *       201:
 *         description: Product created
 *       400:
 *         description: Validation error
 *       409:
 *         description: Duplicate SKU conflict
 */
productRoutes.post(
  '/',
  validateRequest({ body: createProductSchema }),
  productController.createProduct,
);

/**
 * @openapi
 * /products:
 *   get:
 *     summary: List products with pagination, search, category, and low-stock filters
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: Paginated list of products
 *       400:
 *         description: Invalid query parameters
 */
productRoutes.get(
  '/',
  validateRequest({ query: listProductsQuerySchema }),
  productController.listProducts,
);

/**
 * @openapi
 * /products/low-stock:
 *   get:
 *     summary: List products at or below minimum stock level
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: Paginated list of low-stock products
 *       400:
 *         description: Invalid pagination parameters
 */
productRoutes.get(
  '/low-stock',
  validateRequest({ query: lowStockQuerySchema }),
  productController.listLowStockProducts,
);

/**
 * @openapi
 * /products/most-expensive:
 *   get:
 *     summary: List the most expensive products
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: Unpaginated list of the most expensive products
 *       400:
 *         description: Invalid limit
 *       500:
 *         description: Internal server error
 */
productRoutes.get(
  '/most-expensive',
  validateRequest({ query: mostExpensiveProductsQuerySchema }),
  productController.listMostExpensiveProducts,
);

/**
 * @openapi
 * /products/{id}:
 *   get:
 *     summary: Get a product by ID
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: Product found
 *       400:
 *         description: Invalid product ID
 *       404:
 *         description: Product not found
 */
productRoutes.get(
  '/:id',
  validateRequest({ params: productIdParamsSchema }),
  productController.getProductById,
);

/**
 * @openapi
 * /products/{id}:
 *   put:
 *     summary: Update a product by ID
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: Product updated
 *       400:
 *         description: Invalid ID or payload
 *       404:
 *         description: Product not found
 *       409:
 *         description: Duplicate SKU conflict
 */
productRoutes.put(
  '/:id',
  validateRequest({ params: productIdParamsSchema, body: updateProductSchema }),
  productController.updateProduct,
);

/**
 * @openapi
 * /products/{id}:
 *   delete:
 *     summary: Delete a product by ID
 *     tags: [Products]
 *     responses:
 *       204:
 *         description: Product deleted
 *       400:
 *         description: Invalid product ID
 *       404:
 *         description: Product not found
 */
productRoutes.delete(
  '/:id',
  validateRequest({ params: productIdParamsSchema }),
  productController.deleteProduct,
);

export { productRoutes };
