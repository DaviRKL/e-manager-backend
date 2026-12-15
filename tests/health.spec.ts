import express, { type Express } from 'express';
import mongoose from 'mongoose';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { app } from '../src/app';
import { enUs } from '../src/i18n/en-us';
import { ptBr } from '../src/i18n/pt-br';
import { errorHandler } from '../src/middlewares/errorHandler';
import { localeMiddleware } from '../src/middlewares/localeMiddleware';
import { AppError } from '../src/utils/AppError';

interface ErrorPayload {
  message: string;
  code: string;
  details?: Record<string, string[]>;
}

function createErrorTestApp(): Express {
  const testApp = express();
  testApp.use(localeMiddleware);
  testApp.use(express.json());

  testApp.get('/test/app-error', (_req, _res, next) => {
    next(new AppError(404, 'PRODUCT_NOT_FOUND'));
  });

  testApp.post('/test/zod-error', (req, res, next) => {
    const schema = z.object({
      sku: z.string().min(1),
      price: z.number().positive(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      next(parsed.error);
      return;
    }
    res.status(200).json(parsed.data);
  });

  testApp.get('/test/cast-error', (_req, _res, next) => {
    next(new mongoose.Error.CastError('ObjectId', 'invalid-id', 'id'));
  });

  testApp.get('/test/duplicate-sku', (_req, _res, next) => {
    const duplicateError = Object.assign(new Error('E11000 duplicate key error'), {
      code: 11000,
      keyPattern: { sku: 1 },
    });
    next(duplicateError);
  });

  testApp.get('/test/unexpected-error', (_req, _res, next) => {
    next(new Error('Unexpected database failure'));
  });

  testApp.use(errorHandler);
  return testApp;
}

describe('Health Check & i18n Error Smoke Tests', () => {
  it('GET /health should return 200 OK with { status: "ok" }', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('should return localized 404 in pt-br by default when route does not exist', async () => {
    const response = await request(app).get('/unknown-route');
    const body = response.body as ErrorPayload;

    expect(response.status).toBe(404);
    expect(body).toEqual({
      message: ptBr.ROUTE_NOT_FOUND,
      code: 'ROUTE_NOT_FOUND',
    });
  });

  it('should return localized 404 in en-us when ?lang=en-us is provided', async () => {
    const response = await request(app).get('/unknown-route?lang=en-us');
    const body = response.body as ErrorPayload;

    expect(response.status).toBe(404);
    expect(body).toEqual({
      message: enUs.ROUTE_NOT_FOUND,
      code: 'ROUTE_NOT_FOUND',
    });
  });

  it('should return localized 404 in en-us when Accept-Language prefers English', async () => {
    const response = await request(app)
      .get('/unknown-route')
      .set('Accept-Language', 'en-US,en;q=0.9,pt-BR;q=0.8');
    const body = response.body as ErrorPayload;

    expect(response.status).toBe(404);
    expect(body).toEqual({
      message: enUs.ROUTE_NOT_FOUND,
      code: 'ROUTE_NOT_FOUND',
    });
  });

  it('should prioritize ?lang=pt-br over Accept-Language header', async () => {
    const response = await request(app)
      .get('/unknown-route?lang=pt-br')
      .set('Accept-Language', 'en-US,en;q=0.9');
    const body = response.body as ErrorPayload;

    expect(response.status).toBe(404);
    expect(body).toEqual({
      message: ptBr.ROUTE_NOT_FOUND,
      code: 'ROUTE_NOT_FOUND',
    });
  });

  it('should return localized 400 for malformed JSON payload', async () => {
    const response = await request(app)
      .post('/health')
      .set('Content-Type', 'application/json')
      .set('Accept-Language', 'en-US')
      .send('{"broken":');
    const body = response.body as ErrorPayload;

    expect(response.status).toBe(400);
    expect(body).toEqual({
      message: enUs.INVALID_JSON,
      code: 'INVALID_JSON',
    });
  });

  describe('errorHandler translations', () => {
    const testApp = createErrorTestApp();

    it('should translate AppError in pt-br and en-us', async () => {
      const ptRes = await request(testApp).get('/test/app-error');
      const enRes = await request(testApp).get('/test/app-error?lang=en-us');

      expect(ptRes.status).toBe(404);
      expect(ptRes.body).toEqual({
        message: ptBr.PRODUCT_NOT_FOUND,
        code: 'PRODUCT_NOT_FOUND',
      });

      expect(enRes.status).toBe(404);
      expect(enRes.body).toEqual({
        message: enUs.PRODUCT_NOT_FOUND,
        code: 'PRODUCT_NOT_FOUND',
      });
    });

    it('should translate ZodError into 400 with field details', async () => {
      const response = await request(testApp)
        .post('/test/zod-error?lang=en-us')
        .send({ sku: '', price: -5 });
      const body = response.body as ErrorPayload;

      expect(response.status).toBe(400);
      expect(body.code).toBe('VALIDATION_ERROR');
      expect(body.message).toBe(enUs.VALIDATION_ERROR);
      expect(body.details).toBeDefined();
      expect(body.details?.sku?.length).toBeGreaterThan(0);
      expect(body.details?.price?.length).toBeGreaterThan(0);
    });

    it('should translate Mongoose CastError into 400 INVALID_ID', async () => {
      const ptRes = await request(testApp).get('/test/cast-error');
      const enRes = await request(testApp).get('/test/cast-error?lang=en-us');

      expect(ptRes.status).toBe(400);
      expect(ptRes.body).toEqual({
        message: ptBr.INVALID_ID,
        code: 'INVALID_ID',
      });

      expect(enRes.status).toBe(400);
      expect(enRes.body).toEqual({
        message: enUs.INVALID_ID,
        code: 'INVALID_ID',
      });
    });

    it('should translate Mongo E11000 SKU conflict into 409 DUPLICATE_SKU', async () => {
      const ptRes = await request(testApp).get('/test/duplicate-sku');
      const enRes = await request(testApp).get('/test/duplicate-sku?lang=en-us');

      expect(ptRes.status).toBe(409);
      expect(ptRes.body).toEqual({
        message: ptBr.DUPLICATE_SKU,
        code: 'DUPLICATE_SKU',
      });

      expect(enRes.status).toBe(409);
      expect(enRes.body).toEqual({
        message: enUs.DUPLICATE_SKU,
        code: 'DUPLICATE_SKU',
      });
    });

    it('should translate unexpected errors into 500 INTERNAL_SERVER_ERROR in pt-br and en-us', async () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);

      const ptRes = await request(testApp).get('/test/unexpected-error');
      const enRes = await request(testApp).get('/test/unexpected-error?lang=en-us');

      expect(ptRes.status).toBe(500);
      expect(ptRes.body).toEqual({
        message: ptBr.INTERNAL_SERVER_ERROR,
        code: 'INTERNAL_SERVER_ERROR',
      });

      expect(enRes.status).toBe(500);
      expect(enRes.body).toEqual({
        message: enUs.INTERNAL_SERVER_ERROR,
        code: 'INTERNAL_SERVER_ERROR',
      });

      expect(consoleErrorSpy).toHaveBeenCalledTimes(2);
    });
  });
});
