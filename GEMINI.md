# Project Context: e-manager Backend API

## 1. Overview & Tech Stack
RESTful API for inventory management (`e-manager`), supporting product CRUD, server-side pagination, search, category filtering, low-stock alerts, BRL currency formatting, and pt-BR / en-US internationalization.

- **Runtime & Language:** Node.js (v20+) + TypeScript (`strict: true`)
- **Framework:** Express
- **Database & ODM:** MongoDB Atlas + Mongoose
- **Validation:** Zod (body, query, and route params)
- **Documentation:** Swagger UI (`swagger-ui-express` + OpenAPI 3.0)
- **Testing:** Vitest + Supertest + `mongodb-memory-server`
- **Deployment:** Render

## 2. Strict Coding Rules (Non-Negotiable)
1. **Zero `any` Policy (RNF2):** Never use `any`, `@ts-ignore`, or `@ts-expect-error`. ESLint must enforce `@typescript-eslint/no-explicit-any: "error"`. Infer types from Zod schemas (`z.infer<typeof schema>`) and Mongoose `HydratedDocument`.
2. **Layered Architecture:**
   - `src/routes/` -> Route definitions and Swagger JSDoc/OpenAPI annotations only.
   - `src/controllers/` -> HTTP layer (extracts `req`, calls service, returns `res.status().json()`). Zero business logic or direct Mongoose calls.
   - `src/services/` -> Business rules, SKU uniqueness checks, pagination math, and error throwing (`AppError`).
   - `src/models/` -> Mongoose schemas, indexes, and virtuals.
   - `src/schemas/` -> Zod validation schemas for `body`, `query`, and `params`.
   - `src/middlewares/` -> `validateRequest`, `localeMiddleware` (i18n), and global `errorHandler`.
   - `src/i18n/` -> Strongly-typed translation dictionaries (`pt-br.ts`, `en-us.ts`).
3. **Conventional Commits:** All commit messages must follow Conventional Commits in English (`feat:`, `fix:`, `chore:`, `test:`, `docs:`).

## 3. Domain Model & Business Rules
- **Product Fields:**
  - `sku`: `string` (required, unique, trimmed, uppercase) — **RN2, RN6**
  - `name`: `string` (required, trimmed, min 3 chars)
  - `category`: `string` (required, trimmed)
  - `price`: `number` (required, `> 0`) — **RN3**
  - `formattedPrice`: virtual `string` formatted in `pt-BR` BRL (`R$ 129,90`) — **RN1**
  - `quantity`: `number` (required, integer `>= 0`) — **RN4**
  - `minStock`: `number` (required, integer `>= 0`, default `5`) — **RN5**
  - `isLowStock`: virtual `boolean` (`quantity <= minStock`) — **RN5**
  - `createdAt` / `updatedAt`: Mongoose timestamps
- **Duplicate SKU:** Must return HTTP `409 Conflict` with localized message before or upon MongoDB `E11000` error.
- **Invalid Mongo ObjectId:** Must return HTTP `400 Bad Request` (not `500`).
- **Not Found:** Must return HTTP `404 Not Found` on `GET`, `PUT`, and `DELETE` when product ID does not exist.

## 4. API Contract
- `GET /health` -> `{ status: "ok" }` (Render health check)
- `GET /docs` -> Swagger UI
- `POST /products` -> `201 Created`
- `GET /products` -> `200 OK` with `{ data: Product[], meta: { total, page, limit, totalPages } }`. Supports `?page=1&limit=10&search=&category=&lowStock=true`.
- `GET /products/low-stock` -> `200 OK` (MUST be registered BEFORE `/products/:id`).
- `GET /products/:id` -> `200 OK` | `404 Not Found`
- `PUT /products/:id` -> `200 OK` | `404 Not Found` | `409 Conflict`
- `DELETE /products/:id` -> `204 No Content` | `404 Not Found`

## 5. Internationalization (i18n)
- Detect locale in `localeMiddleware` via `req.query.lang` or `req.headers['accept-language']`. Normalize to `'pt-br'` (default) or `'en-us'` and attach `req.locale` and `req.t`.
- All error responses follow `{ message: string, code: string, details?: Record<string, string[]> }`.