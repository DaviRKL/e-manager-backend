import mongoose from 'mongoose';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { enUs } from '../src/i18n/en-us';
import { ptBr } from '../src/i18n/pt-br';
import { Product } from '../src/models/Product';
import { setupTestDb } from './helpers/testDb';

interface ProductResponse {
  _id: string;
  id: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  formattedPrice: string;
  quantity: number;
  minStock: number;
  isLowStock: boolean;
  createdAt: string;
  updatedAt: string;
}

interface PaginatedProductsResponse {
  data: ProductResponse[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

interface ErrorResponse {
  message: string;
  code: string;
  details?: Record<string, string[]>;
}

const formatBrl = (value: number): string =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);

describe('Products API Integration Tests', () => {
  setupTestDb();

  describe('POST /products (RN1–RN6)', () => {
    it('should create a product (201), normalize SKU, default minStock to 5, and expose BRL formattedPrice & isLowStock', async () => {
      const response = await request(app).post('/products').send({
        sku: '  kb-mech-01  ',
        name: 'Teclado Mecânico RGB',
        category: 'Peripherals',
        price: 129.9,
        quantity: 12,
      });

      const body = response.body as ProductResponse;

      expect(response.status).toBe(201);
      expect(body.sku).toBe('KB-MECH-01');
      expect(body.name).toBe('Teclado Mecânico RGB');
      expect(body.category).toBe('Peripherals');
      expect(body.price).toBe(129.9);
      expect(body.formattedPrice).toBe(formatBrl(129.9));
      expect(body.formattedPrice).toMatch(/^R\$\s?129,90$/);
      expect(body.quantity).toBe(12);
      expect(body.minStock).toBe(5);
      expect(body.isLowStock).toBe(false);
      expect(body._id).toBeDefined();
    });

    it('should allow quantity = 0 (RN4) and flag isLowStock = true when quantity <= minStock (RN5)', async () => {
      const response = await request(app).post('/products').send({
        sku: 'ZERO-STOCK-01',
        name: 'USB-C Adapter',
        category: 'Accessories',
        price: 49.9,
        quantity: 0,
        minStock: 2,
      });

      const body = response.body as ProductResponse;

      expect(response.status).toBe(201);
      expect(body.quantity).toBe(0);
      expect(body.minStock).toBe(2);
      expect(body.isLowStock).toBe(true);
    });

    it('should return 409 Conflict with localized message on duplicate SKU (RN2, RN6)', async () => {
      await request(app).post('/products').send({
        sku: 'SKU-100',
        name: 'Mouse Gamer',
        category: 'Peripherals',
        price: 89.9,
        quantity: 10,
      });

      const ptRes = await request(app).post('/products').send({
        sku: ' sku-100 ',
        name: 'Mouse Gamer 2',
        category: 'Peripherals',
        price: 99.9,
        quantity: 8,
      });

      expect(ptRes.status).toBe(409);
      expect(ptRes.body).toEqual({
        message: ptBr.DUPLICATE_SKU,
        code: 'DUPLICATE_SKU',
      });

      const enRes = await request(app)
        .post('/products')
        .set('Accept-Language', 'en-US')
        .send({
          sku: 'SKU-100',
          name: 'Mouse Gamer 2',
          category: 'Peripherals',
          price: 99.9,
          quantity: 8,
        });

      expect(enRes.status).toBe(409);
      expect(enRes.body).toEqual({
        message: enUs.DUPLICATE_SKU,
        code: 'DUPLICATE_SKU',
      });
    });

    it('should return 400 Bad Request for RN3/RN4/RN5 payload violations in pt-br and en-us', async () => {
      const ptRes = await request(app).post('/products').send({
        sku: '   ',
        name: 'AB',
        category: '',
        price: 0,
        quantity: 1.5,
        minStock: -1,
      });

      const ptBody = ptRes.body as ErrorResponse;
      expect(ptRes.status).toBe(400);
      expect(ptBody.code).toBe('VALIDATION_ERROR');
      expect(ptBody.message).toBe(ptBr.VALIDATION_ERROR);
      expect(ptBody.details?.sku).toContain(ptBr.PRODUCT_SKU_REQUIRED);
      expect(ptBody.details?.name).toContain(ptBr.PRODUCT_NAME_MIN);
      expect(ptBody.details?.category).toContain(ptBr.PRODUCT_CATEGORY_REQUIRED);
      expect(ptBody.details?.price).toContain(ptBr.PRODUCT_PRICE_POSITIVE);
      expect(ptBody.details?.quantity).toContain(ptBr.PRODUCT_QUANTITY_INT);
      expect(ptBody.details?.minStock).toContain(ptBr.PRODUCT_MIN_STOCK_MIN);

      const enRes = await request(app).post('/products?lang=en-us').send({
        sku: 'VALID-1',
        name: 'Valid Product',
        category: 'Electronics',
        price: -15,
        quantity: -3,
        minStock: 2.5,
      });

      const enBody = enRes.body as ErrorResponse;
      expect(enRes.status).toBe(400);
      expect(enBody.code).toBe('VALIDATION_ERROR');
      expect(enBody.message).toBe(enUs.VALIDATION_ERROR);
      expect(enBody.details?.price).toContain(enUs.PRODUCT_PRICE_POSITIVE);
      expect(enBody.details?.quantity).toContain(enUs.PRODUCT_QUANTITY_MIN);
      expect(enBody.details?.minStock).toContain(enUs.PRODUCT_MIN_STOCK_INT);
    });
  });

  describe('GET /products & GET /products/low-stock (RF5–RF7, RN5)', () => {
    beforeEach(async () => {
      await Product.create([
        {
          sku: 'MON-27',
          name: 'Monitor 27 4K',
          category: 'Monitors',
          price: 1899.5,
          quantity: 3,
          minStock: 5,
        },
        {
          sku: 'MON-24',
          name: 'Monitor 24 Full HD',
          category: 'Monitors',
          price: 899.9,
          quantity: 5,
          minStock: 5,
        },
        {
          sku: 'KEY-01',
          name: 'Keyboard Compact (Pro)',
          category: 'Peripherals',
          price: 250,
          quantity: 15,
          minStock: 5,
        },
        {
          sku: 'MOU-02',
          name: 'Wireless Mouse',
          category: 'Peripherals',
          price: 149.9,
          quantity: 2,
          minStock: 4,
        },
        {
          sku: 'CAB-03',
          name: 'HDMI Cable',
          category: 'Accessories',
          price: 45,
          quantity: 30,
          minStock: 10,
        },
      ]);
    });

    it('should return paginated products with meta (200 OK) and reject invalid pagination params (400)', async () => {
      const page1Res = await request(app).get('/products?page=1&limit=2');
      const page1 = page1Res.body as PaginatedProductsResponse;

      expect(page1Res.status).toBe(200);
      expect(page1.data).toHaveLength(2);
      expect(page1.meta).toEqual({
        total: 5,
        page: 1,
        limit: 2,
        totalPages: 3,
      });

      const page3Res = await request(app).get('/products?page=3&limit=2');
      const page3 = page3Res.body as PaginatedProductsResponse;

      expect(page3Res.status).toBe(200);
      expect(page3.data).toHaveLength(1);
      expect(page3.meta).toEqual({
        total: 5,
        page: 3,
        limit: 2,
        totalPages: 3,
      });

      const invalidPageRes = await request(app).get('/products?page=0&limit=101&lang=en-us');
      const invalidPageBody = invalidPageRes.body as ErrorResponse;
      expect(invalidPageRes.status).toBe(400);
      expect(invalidPageBody.code).toBe('VALIDATION_ERROR');
      expect(invalidPageBody.message).toBe(enUs.VALIDATION_ERROR);
      expect(invalidPageBody.details?.page).toContain(enUs.INVALID_QUERY_PAGINATION);
      expect(invalidPageBody.details?.limit).toContain(enUs.INVALID_QUERY_PAGINATION);
    });

    it('should filter by search (name or sku, including regex special chars), category, and combined filters', async () => {
      const skuSearchRes = await request(app).get('/products?search=mon-2');
      const skuSearchBody = skuSearchRes.body as PaginatedProductsResponse;

      expect(skuSearchRes.status).toBe(200);
      expect(skuSearchBody.meta.total).toBe(2);
      expect(skuSearchBody.data.map((item) => item.sku).sort()).toEqual(['MON-24', 'MON-27']);

      const specialCharSearchRes = await request(app).get('/products?search=(Pro)');
      const specialCharSearchBody = specialCharSearchRes.body as PaginatedProductsResponse;

      expect(specialCharSearchRes.status).toBe(200);
      expect(specialCharSearchBody.meta.total).toBe(1);
      expect(specialCharSearchBody.data[0]?.sku).toBe('KEY-01');

      const categoryRes = await request(app).get('/products?category=peripherals');
      const categoryBody = categoryRes.body as PaginatedProductsResponse;

      expect(categoryRes.status).toBe(200);
      expect(categoryBody.meta.total).toBe(2);
      expect(categoryBody.data.every((item) => item.category === 'Peripherals')).toBe(true);

      const combinedRes = await request(app).get('/products?category=peripherals&lowStock=true');
      const combinedBody = combinedRes.body as PaginatedProductsResponse;

      expect(combinedRes.status).toBe(200);
      expect(combinedBody.meta.total).toBe(1);
      expect(combinedBody.data[0]?.sku).toBe('MOU-02');
    });

    it('should handle empty filter query strings gracefully', async () => {
      const response = await request(app).get(
        '/products?page=1&limit=10&search=&category=&lowStock=',
      );
      const body = response.body as PaginatedProductsResponse;

      expect(response.status).toBe(200);
      expect(body.meta.total).toBe(5);
    });

    it('should filter low-stock items on GET /products?lowStock=true and GET /products/low-stock', async () => {
      const queryLowStockRes = await request(app).get('/products?lowStock=true');
      const queryLowStockBody = queryLowStockRes.body as PaginatedProductsResponse;

      expect(queryLowStockRes.status).toBe(200);
      expect(queryLowStockBody.meta.total).toBe(3);
      expect(queryLowStockBody.data.every((item) => item.isLowStock)).toBe(true);
      expect(queryLowStockBody.data.map((item) => item.sku).sort()).toEqual([
        'MON-24',
        'MON-27',
        'MOU-02',
      ]);

      const dedicatedRes = await request(app).get('/products/low-stock?page=1&limit=2');
      const dedicatedBody = dedicatedRes.body as PaginatedProductsResponse;

      expect(dedicatedRes.status).toBe(200);
      expect(dedicatedBody.data).toHaveLength(2);
      expect(dedicatedBody.meta).toEqual({
        total: 3,
        page: 1,
        limit: 2,
        totalPages: 2,
      });
      expect(dedicatedBody.data.every((item) => item.isLowStock)).toBe(true);
    });
  });

  describe('GET /products/most-expensive', () => {
    beforeEach(async () => {
      const baseCreatedAt = new Date('2026-01-01T00:00:00.000Z');
      await Product.create(
        Array.from({ length: 12 }, (_, index) => {
          const createdAt = new Date(baseCreatedAt.getTime() + index * 1000);
          return {
            sku: `EXP-${String(index + 1).padStart(2, '0')}`,
            name: `Expensive Product ${index + 1}`,
            category: 'Electronics',
            price: index < 2 ? 200 : 200 - index,
            quantity: index === 1 ? 0 : 10,
            minStock: 5,
            createdAt,
            updatedAt: createdAt,
          };
        }),
      );
    });

    it('should return the top 10 sorted by price then createdAt, with virtuals and no pagination wrapper', async () => {
      const response = await request(app).get('/products/most-expensive');
      const products = response.body as ProductResponse[];

      expect(response.status).toBe(200);
      expect(products).toHaveLength(10);
      expect(products.map((product) => product.sku)).toEqual([
        'EXP-02',
        'EXP-01',
        'EXP-03',
        'EXP-04',
        'EXP-05',
        'EXP-06',
        'EXP-07',
        'EXP-08',
        'EXP-09',
        'EXP-10',
      ]);
      expect(products[0]?.formattedPrice).toBe(formatBrl(200));
      expect(products[0]?.isLowStock).toBe(true);
      expect(products[1]?.isLowStock).toBe(false);
    });

    it('should honor a custom limit', async () => {
      const response = await request(app).get('/products/most-expensive?limit=5');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(5);
      expect(response.body.map((product: ProductResponse) => product.sku)).toEqual([
        'EXP-02',
        'EXP-01',
        'EXP-03',
        'EXP-04',
        'EXP-05',
      ]);
    });

    it.each(['0', '-3', 'abc', '51'])('should reject invalid limit %s with 400', async (limit) => {
      const response = await request(app).get(`/products/most-expensive?limit=${limit}`);
      const body = response.body as ErrorResponse;

      expect(response.status).toBe(400);
      expect(body.code).toBe('VALIDATION_ERROR');
    });

    it('should return an empty array when there are no products', async () => {
      await Product.deleteMany({});

      const response = await request(app).get('/products/most-expensive');

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });
  });

  describe('GET /products/:id, PUT /products/:id, DELETE /products/:id', () => {
    it('should execute full CRUD lifecycle and update virtuals accurately', async () => {
      const createRes = await request(app).post('/products').send({
        sku: 'DESK-01',
        name: 'Standing Desk',
        category: 'Furniture',
        price: 1500,
        quantity: 6,
        minStock: 5,
      });
      const created = createRes.body as ProductResponse;
      expect(createRes.status).toBe(201);
      expect(created.isLowStock).toBe(false);

      const getRes = await request(app).get(`/products/${created._id}`);
      expect(getRes.status).toBe(200);
      expect((getRes.body as ProductResponse).sku).toBe('DESK-01');
      expect((getRes.body as ProductResponse).formattedPrice).toBe(formatBrl(1500));

      const updateRes = await request(app).put(`/products/${created._id}`).send({
        sku: '  desk-01  ',
        name: 'Standing Desk Pro',
        category: 'Furniture',
        price: 1999.9,
        quantity: 4,
        minStock: 5,
      });
      const updated = updateRes.body as ProductResponse;
      expect(updateRes.status).toBe(200);
      expect(updated.sku).toBe('DESK-01');
      expect(updated.name).toBe('Standing Desk Pro');
      expect(updated.formattedPrice).toBe(formatBrl(1999.9));
      expect(updated.isLowStock).toBe(true);

      const deleteRes = await request(app).delete(`/products/${created._id}`);
      expect(deleteRes.status).toBe(204);

      const afterDeleteRes = await request(app).get(`/products/${created._id}`);
      expect(afterDeleteRes.status).toBe(404);
      expect(afterDeleteRes.body).toEqual({
        message: ptBr.PRODUCT_NOT_FOUND,
        code: 'PRODUCT_NOT_FOUND',
      });
    });

    it('should return 409 Conflict when PUT collides with another product SKU', async () => {
      const firstRes = await request(app).post('/products').send({
        sku: 'FIRST-01',
        name: 'First Product',
        category: 'General',
        price: 50,
        quantity: 10,
      });
      const secondRes = await request(app).post('/products').send({
        sku: 'SECOND-02',
        name: 'Second Product',
        category: 'General',
        price: 60,
        quantity: 10,
      });

      const second = secondRes.body as ProductResponse;
      expect(firstRes.status).toBe(201);

      const conflictRes = await request(app)
        .put(`/products/${second._id}?lang=en-us`)
        .send({
          sku: 'first-01',
          name: 'Second Product Updated',
          category: 'General',
          price: 65,
          quantity: 12,
          minStock: 5,
        });

      expect(conflictRes.status).toBe(409);
      expect(conflictRes.body).toEqual({
        message: enUs.DUPLICATE_SKU,
        code: 'DUPLICATE_SKU',
      });
    });

    it('should return 400 Bad Request for malformed ObjectId and 404 Not Found for non-existent ObjectId in both locales', async () => {
      const nonExistentId = new mongoose.Types.ObjectId().toString();

      const invalidGetEn = await request(app).get('/products/not-a-valid-id?lang=en-us');
      const invalidGetEnBody = invalidGetEn.body as ErrorResponse;
      expect(invalidGetEn.status).toBe(400);
      expect(invalidGetEnBody.code).toBe('VALIDATION_ERROR');
      expect(invalidGetEnBody.message).toBe(enUs.VALIDATION_ERROR);
      expect(invalidGetEnBody.details?.id).toContain(enUs.INVALID_PRODUCT_ID);

      const invalidGetPt = await request(app).get('/products/not-a-valid-id');
      const invalidGetPtBody = invalidGetPt.body as ErrorResponse;
      expect(invalidGetPt.status).toBe(400);
      expect(invalidGetPtBody.code).toBe('VALIDATION_ERROR');
      expect(invalidGetPtBody.message).toBe(ptBr.VALIDATION_ERROR);
      expect(invalidGetPtBody.details?.id).toContain(ptBr.INVALID_PRODUCT_ID);

      const invalidPut = await request(app).put('/products/123').send({
        sku: 'X-1',
        name: 'Test Item',
        category: 'General',
        price: 10,
        quantity: 1,
      });
      expect(invalidPut.status).toBe(400);

      const invalidDelete = await request(app).delete('/products/123');
      expect(invalidDelete.status).toBe(400);

      const missingGet = await request(app)
        .get(`/products/${nonExistentId}`)
        .set('Accept-Language', 'en-US');
      expect(missingGet.status).toBe(404);
      expect(missingGet.body).toEqual({
        message: enUs.PRODUCT_NOT_FOUND,
        code: 'PRODUCT_NOT_FOUND',
      });

      const missingPut = await request(app).put(`/products/${nonExistentId}`).send({
        sku: 'MISS-1',
        name: 'Missing Item',
        category: 'General',
        price: 10,
        quantity: 1,
        minStock: 5,
      });
      expect(missingPut.status).toBe(404);
      expect(missingPut.body).toEqual({
        message: ptBr.PRODUCT_NOT_FOUND,
        code: 'PRODUCT_NOT_FOUND',
      });

      const missingDelete = await request(app).delete(`/products/${nonExistentId}`);
      expect(missingDelete.status).toBe(404);
      expect(missingDelete.body).toEqual({
        message: ptBr.PRODUCT_NOT_FOUND,
        code: 'PRODUCT_NOT_FOUND',
      });
    });
  });
});
