import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app';
import type { OpenApiDocument } from '../src/config/swagger';

describe('Swagger / OpenAPI 3.0 Documentation', () => {
  it('GET /docs.json should return a valid OpenAPI 3.0 specification for all endpoints', async () => {
    const response = await request(app).get('/docs.json');
    const spec = response.body as OpenApiDocument;

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('application/json');
    expect(spec.openapi).toBe('3.0.3');
    expect(spec.info.title).toBe('e-manager Backend API');

    expect(spec.paths['/health']?.get).toBeDefined();
    expect(spec.paths['/products']?.post).toBeDefined();
    expect(spec.paths['/products']?.get).toBeDefined();
    expect(spec.paths['/products/low-stock']?.get).toBeDefined();
    expect(spec.paths['/products/most-expensive']?.get).toBeDefined();
    expect(spec.paths['/products/{id}']?.get).toBeDefined();
    expect(spec.paths['/products/{id}']?.put).toBeDefined();
    expect(spec.paths['/products/{id}']?.delete).toBeDefined();

    expect(spec.components.schemas.Product?.properties?.formattedPrice).toBeDefined();
    expect(spec.components.schemas.Product?.properties?.isLowStock).toBeDefined();
    expect(spec.components.schemas.PaginationMeta).toBeDefined();
    expect(spec.components.schemas.ErrorResponse).toBeDefined();

    expect(spec.components.parameters.LangQueryParam).toBeDefined();
    expect(spec.components.parameters.AcceptLanguageHeader).toBeDefined();
    expect(spec.components.parameters.PageParam).toBeDefined();
    expect(spec.components.parameters.LimitParam).toBeDefined();
    expect(spec.components.parameters.MostExpensiveLimitParam).toBeDefined();
    expect(spec.components.parameters.SearchParam).toBeDefined();
    expect(spec.components.parameters.CategoryParam).toBeDefined();
    expect(spec.components.parameters.LowStockParam).toBeDefined();

    const createResponses = spec.paths['/products']?.post?.responses;
    expect(createResponses?.['201']).toBeDefined();
    expect(createResponses?.['400']).toBeDefined();
    expect(createResponses?.['409']).toBeDefined();
    expect(createResponses?.['500']).toBeDefined();

    const getByIdResponses = spec.paths['/products/{id}']?.get?.responses;
    expect(getByIdResponses?.['200']).toBeDefined();
    expect(getByIdResponses?.['400']).toBeDefined();
    expect(getByIdResponses?.['404']).toBeDefined();
    expect(getByIdResponses?.['500']).toBeDefined();

    const mostExpensiveOperation = spec.paths['/products/most-expensive']?.get;
    expect(mostExpensiveOperation?.parameters).toEqual([
      { $ref: '#/components/parameters/LangQueryParam' },
      { $ref: '#/components/parameters/AcceptLanguageHeader' },
      { $ref: '#/components/parameters/MostExpensiveLimitParam' },
    ]);
    expect(mostExpensiveOperation?.responses['200']).toBeDefined();
    expect(mostExpensiveOperation?.responses['400']).toBeDefined();
    expect(mostExpensiveOperation?.responses['500']).toBeDefined();
    expect(mostExpensiveOperation?.responses['200']).toMatchObject({
      content: {
        'application/json': {
          schema: {
            type: 'array',
            items: { $ref: '#/components/schemas/Product' },
          },
        },
      },
    });
    expect(
      spec.components.parameters.MostExpensiveLimitParam?.schema,
    ).toEqual({
      type: 'integer',
      minimum: 1,
      maximum: 50,
      default: 10,
    });
  });

  it('GET /docs should render Swagger UI HTML with 200 OK', async () => {
    const response = await request(app).get('/docs');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('text/html');
    expect(response.text).toContain('id="swagger-ui"');
    expect(response.text).toContain('e-manager API Docs');
  });

  it('GET /docs/ and GET /docs/swagger-ui-init.js should serve Swagger UI assets cleanly', async () => {
    const htmlRes = await request(app).get('/docs/');
    expect(htmlRes.status).toBe(200);
    expect(htmlRes.headers['content-type']).toContain('text/html');

    const initJsRes = await request(app).get('/docs/swagger-ui-init.js');
    expect(initJsRes.status).toBe(200);
    expect(initJsRes.headers['content-type']).toContain('application/javascript');
    expect(initJsRes.text).toContain('e-manager Backend API');
  });
});
