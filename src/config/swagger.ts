export interface OpenApiSchema {
  type?: 'string' | 'number' | 'integer' | 'boolean' | 'array' | 'object';
  format?: string;
  description?: string;
  example?: string | number | boolean;
  default?: string | number | boolean;
  minimum?: number;
  exclusiveMinimum?: boolean;
  maximum?: number;
  minLength?: number;
  pattern?: string;
  enum?: readonly string[];
  items?: OpenApiSchema | { $ref: string };
  properties?: Record<string, OpenApiSchema | { $ref: string }>;
  additionalProperties?: boolean | OpenApiSchema;
  required?: readonly string[];
  $ref?: string;
}

export interface OpenApiParameter {
  name?: string;
  in?: 'query' | 'header' | 'path' | 'cookie';
  description?: string;
  required?: boolean;
  schema?: OpenApiSchema;
  $ref?: string;
}

export interface OpenApiMediaType {
  schema: OpenApiSchema | { $ref: string };
  example?: Record<string, unknown>;
}

export interface OpenApiRequestBody {
  description?: string;
  required: boolean;
  content: {
    'application/json': OpenApiMediaType;
  };
}

export interface OpenApiResponse {
  description: string;
  content?: {
    'application/json': OpenApiMediaType;
  };
}

export interface OpenApiRef {
  $ref: string;
}

export interface OpenApiOperation {
  tags: readonly string[];
  summary: string;
  description?: string;
  parameters?: readonly OpenApiParameter[];
  requestBody?: OpenApiRequestBody;
  responses: Record<string, OpenApiResponse | OpenApiRef>;
}

export interface OpenApiPathItem {
  get?: OpenApiOperation;
  post?: OpenApiOperation;
  put?: OpenApiOperation;
  delete?: OpenApiOperation;
}

export interface OpenApiDocument {
  openapi: '3.0.3';
  info: {
    title: string;
    version: string;
    description: string;
  };
  servers: ReadonlyArray<{
    url: string;
    description: string;
  }>;
  tags: ReadonlyArray<{
    name: string;
    description: string;
  }>;
  paths: Record<string, OpenApiPathItem>;
  components: {
    schemas: Record<string, OpenApiSchema>;
    parameters: Record<string, OpenApiParameter>;
    responses: Record<string, OpenApiResponse>;
  };
}

const i18nParameters: readonly OpenApiParameter[] = [
  { $ref: '#/components/parameters/LangQueryParam' },
  { $ref: '#/components/parameters/AcceptLanguageHeader' },
];

export const swaggerDocument: OpenApiDocument = {
  openapi: '3.0.3',
  info: {
    title: 'e-manager Backend API',
    version: '1.0.0',
    description:
      'RESTful API for inventory management supporting product CRUD, server-side pagination, search, category and low-stock filtering, BRL formatting, and pt-BR / en-US localization.',
  },
  servers: [
    {
      url: '/',
      description: 'Current server',
    },
  ],
  tags: [
    {
      name: 'Health',
      description: 'Service health check endpoints',
    },
    {
      name: 'Products',
      description: 'Inventory product management endpoints',
    },
  ],
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'API health check',
        description: 'Returns service health status for monitoring and Render health checks.',
        responses: {
          '200': {
            description: 'Service is healthy',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/HealthResponse' },
              },
            },
          },
        },
      },
    },
    '/products': {
      post: {
        tags: ['Products'],
        summary: 'Create a new product',
        description:
          'Creates a product with trimmed, uppercased unique SKU (RN2/RN6), positive price (RN3), non-negative integer quantity (RN4), and optional minStock defaulting to 5 (RN5).',
        parameters: i18nParameters,
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ProductInput' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Product created successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Product' },
              },
            },
          },
          '400': { $ref: '#/components/responses/BadRequestError' },
          '409': { $ref: '#/components/responses/DuplicateSkuError' },
          '500': { $ref: '#/components/responses/InternalServerError' },
        },
      },
      get: {
        tags: ['Products'],
        summary: 'List products with pagination and filters',
        description:
          'Returns paginated products with optional case-insensitive search on name or SKU, category filter, and low-stock filter.',
        parameters: [
          ...i18nParameters,
          { $ref: '#/components/parameters/PageParam' },
          { $ref: '#/components/parameters/LimitParam' },
          { $ref: '#/components/parameters/SearchParam' },
          { $ref: '#/components/parameters/CategoryParam' },
          { $ref: '#/components/parameters/LowStockParam' },
        ],
        responses: {
          '200': {
            description: 'Paginated list of products',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/PaginatedProducts' },
              },
            },
          },
          '400': { $ref: '#/components/responses/BadRequestError' },
          '500': { $ref: '#/components/responses/InternalServerError' },
        },
      },
    },
    '/products/low-stock': {
      get: {
        tags: ['Products'],
        summary: 'List low-stock products',
        description:
          'Dedicated endpoint returning paginated products where quantity <= minStock (RN5).',
        parameters: [
          ...i18nParameters,
          { $ref: '#/components/parameters/PageParam' },
          { $ref: '#/components/parameters/LimitParam' },
        ],
        responses: {
          '200': {
            description: 'Paginated list of low-stock products',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/PaginatedProducts' },
              },
            },
          },
          '400': { $ref: '#/components/responses/BadRequestError' },
          '500': { $ref: '#/components/responses/InternalServerError' },
        },
      },
    },
    '/products/most-expensive': {
      get: {
        tags: ['Products'],
        summary: 'List the most expensive products',
        description:
          'Returns an unpaginated array of products sorted by price descending, then creation date descending. The limit defaults to 10 and can be set from 1 to 50.',
        parameters: [
          ...i18nParameters,
          { $ref: '#/components/parameters/MostExpensiveLimitParam' },
        ],
        responses: {
          '200': {
            description: 'Unpaginated list of the most expensive products',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Product' },
                },
              },
            },
          },
          '400': { $ref: '#/components/responses/BadRequestError' },
          '500': { $ref: '#/components/responses/InternalServerError' },
        },
      },
    },
    '/products/{id}': {
      get: {
        tags: ['Products'],
        summary: 'Get a product by ID',
        parameters: [...i18nParameters, { $ref: '#/components/parameters/ProductIdParam' }],
        responses: {
          '200': {
            description: 'Product details',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Product' },
              },
            },
          },
          '400': { $ref: '#/components/responses/BadRequestError' },
          '404': { $ref: '#/components/responses/ProductNotFoundError' },
          '500': { $ref: '#/components/responses/InternalServerError' },
        },
      },
      put: {
        tags: ['Products'],
        summary: 'Update a product by ID',
        description:
          'Performs a full update of sku, name, category, price, quantity, and minStock while enforcing SKU uniqueness.',
        parameters: [...i18nParameters, { $ref: '#/components/parameters/ProductIdParam' }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ProductInput' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Product updated successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Product' },
              },
            },
          },
          '400': { $ref: '#/components/responses/BadRequestError' },
          '404': { $ref: '#/components/responses/ProductNotFoundError' },
          '409': { $ref: '#/components/responses/DuplicateSkuError' },
          '500': { $ref: '#/components/responses/InternalServerError' },
        },
      },
      delete: {
        tags: ['Products'],
        summary: 'Delete a product by ID',
        parameters: [...i18nParameters, { $ref: '#/components/parameters/ProductIdParam' }],
        responses: {
          '204': {
            description: 'Product deleted successfully',
          },
          '400': { $ref: '#/components/responses/BadRequestError' },
          '404': { $ref: '#/components/responses/ProductNotFoundError' },
          '500': { $ref: '#/components/responses/InternalServerError' },
        },
      },
    },
  },
  components: {
    schemas: {
      HealthResponse: {
        type: 'object',
        properties: {
          status: {
            type: 'string',
            example: 'ok',
          },
        },
        required: ['status'],
      },
      ProductInput: {
        type: 'object',
        properties: {
          sku: {
            type: 'string',
            minLength: 1,
            description: 'Unique product SKU (trimmed and uppercased automatically)',
            example: 'KB-MECH-01',
          },
          name: {
            type: 'string',
            minLength: 3,
            description: 'Product name (minimum 3 characters)',
            example: 'Teclado Mecânico RGB',
          },
          category: {
            type: 'string',
            minLength: 1,
            description: 'Product category',
            example: 'Peripherals',
          },
          price: {
            type: 'number',
            minimum: 0,
            exclusiveMinimum: true,
            description: 'Positive unit price in BRL',
            example: 129.9,
          },
          quantity: {
            type: 'integer',
            minimum: 0,
            description: 'Current stock quantity (integer >= 0)',
            example: 12,
          },
          minStock: {
            type: 'integer',
            minimum: 0,
            default: 5,
            description: 'Low-stock threshold (integer >= 0, defaults to 5)',
            example: 5,
          },
        },
        required: ['sku', 'name', 'category', 'price', 'quantity'],
      },
      Product: {
        type: 'object',
        properties: {
          _id: {
            type: 'string',
            example: '66f1b8f1a3c2d4e5f6a7b8c9',
          },
          id: {
            type: 'string',
            example: '66f1b8f1a3c2d4e5f6a7b8c9',
          },
          sku: {
            type: 'string',
            example: 'KB-MECH-01',
          },
          name: {
            type: 'string',
            example: 'Teclado Mecânico RGB',
          },
          category: {
            type: 'string',
            example: 'Peripherals',
          },
          price: {
            type: 'number',
            example: 129.9,
          },
          formattedPrice: {
            type: 'string',
            description: 'Virtual field formatted in pt-BR BRL currency',
            example: 'R$ 129,90',
          },
          quantity: {
            type: 'integer',
            example: 12,
          },
          minStock: {
            type: 'integer',
            example: 5,
          },
          isLowStock: {
            type: 'boolean',
            description: 'Virtual boolean indicating quantity <= minStock',
            example: false,
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
            example: '2026-12-15T12:00:00.000Z',
          },
          updatedAt: {
            type: 'string',
            format: 'date-time',
            example: '2026-12-15T12:00:00.000Z',
          },
        },
        required: [
          '_id',
          'id',
          'sku',
          'name',
          'category',
          'price',
          'formattedPrice',
          'quantity',
          'minStock',
          'isLowStock',
          'createdAt',
          'updatedAt',
        ],
      },
      PaginationMeta: {
        type: 'object',
        properties: {
          total: {
            type: 'integer',
            example: 25,
          },
          page: {
            type: 'integer',
            example: 1,
          },
          limit: {
            type: 'integer',
            example: 10,
          },
          totalPages: {
            type: 'integer',
            example: 3,
          },
        },
        required: ['total', 'page', 'limit', 'totalPages'],
      },
      PaginatedProducts: {
        type: 'object',
        properties: {
          data: {
            type: 'array',
            items: { $ref: '#/components/schemas/Product' },
          },
          meta: { $ref: '#/components/schemas/PaginationMeta' },
        },
        required: ['data', 'meta'],
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          message: {
            type: 'string',
            description: 'Localized error message (pt-br or en-us)',
            example: 'Dados de entrada inválidos.',
          },
          code: {
            type: 'string',
            description: 'Stable machine-readable error code',
            example: 'VALIDATION_ERROR',
          },
          details: {
            type: 'object',
            description: 'Optional per-field validation error messages',
            additionalProperties: {
              type: 'array',
              items: { type: 'string' },
            },
          },
        },
        required: ['message', 'code'],
      },
    },
    parameters: {
      LangQueryParam: {
        name: 'lang',
        in: 'query',
        required: false,
        description: 'Response locale override (takes precedence over Accept-Language)',
        schema: {
          type: 'string',
          enum: ['pt-br', 'en-us'],
          default: 'pt-br',
        },
      },
      AcceptLanguageHeader: {
        name: 'Accept-Language',
        in: 'header',
        required: false,
        description: 'Preferred response language header',
        schema: {
          type: 'string',
          enum: ['pt-BR', 'en-US'],
          default: 'pt-BR',
        },
      },
      ProductIdParam: {
        name: 'id',
        in: 'path',
        required: true,
        description: 'MongoDB 24-character hex ObjectId',
        schema: {
          type: 'string',
          pattern: '^[0-9a-fA-F]{24}$',
          example: '66f1b8f1a3c2d4e5f6a7b8c9',
        },
      },
      PageParam: {
        name: 'page',
        in: 'query',
        required: false,
        description: 'Page number (1-indexed)',
        schema: {
          type: 'integer',
          minimum: 1,
          default: 1,
        },
      },
      LimitParam: {
        name: 'limit',
        in: 'query',
        required: false,
        description: 'Items per page (1-100)',
        schema: {
          type: 'integer',
          minimum: 1,
          maximum: 100,
          default: 10,
        },
      },
      MostExpensiveLimitParam: {
        name: 'limit',
        in: 'query',
        required: false,
        description: 'Maximum number of products to return (1-50)',
        schema: {
          type: 'integer',
          minimum: 1,
          maximum: 50,
          default: 10,
        },
      },
      SearchParam: {
        name: 'search',
        in: 'query',
        required: false,
        description: 'Case-insensitive search matching product name or SKU',
        schema: {
          type: 'string',
        },
      },
      CategoryParam: {
        name: 'category',
        in: 'query',
        required: false,
        description: 'Case-insensitive exact category filter',
        schema: {
          type: 'string',
        },
      },
      LowStockParam: {
        name: 'lowStock',
        in: 'query',
        required: false,
        description: 'Filter products where quantity <= minStock',
        schema: {
          type: 'string',
          enum: ['true', 'false'],
        },
      },
    },
    responses: {
      BadRequestError: {
        description: 'Bad Request (validation error, malformed JSON, or invalid ObjectId)',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
          },
        },
      },
      ProductNotFoundError: {
        description: 'Product not found',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
          },
        },
      },
      DuplicateSkuError: {
        description: 'Conflict: SKU already exists',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
          },
        },
      },
      InternalServerError: {
        description: 'Unexpected internal server error',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
          },
        },
      },
    },
  },
};
