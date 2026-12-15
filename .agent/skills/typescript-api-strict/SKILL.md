---
name: typescript-api-strict
description: Enforces strict TypeScript without `any`, Zod boundary validation, and clean layered Express + Mongoose architecture for the e-manager API. Use when creating or modifying routes, controllers, services, models, schemas, or middlewares.
---

# TypeScript API Strict Skill

## Rules
1. **Zero `any`:** Never write `any`, `as any`, `@ts-ignore`, or `@ts-expect-error`. Always use `z.infer<typeof schema>`, explicit interfaces/types, or Mongoose typed schemas/documents.
2. **Layer Separation:**
   - `routes/`: Register HTTP verbs/paths and Swagger metadata only.
   - `controllers/`: Parse validated inputs, invoke service methods, and format HTTP status/JSON responses. No business logic or direct model queries.
   - `services/`: Enforce business rules (unique SKU -> `409`, `price > 0`, integer `quantity >= 0`, `quantity <= minStock` low-stock logic, pagination math). Throw `AppError` for domain errors.
   - `models/`: Define Mongoose schemas, indexes (including unique index on `sku`), timestamps, and virtuals (`formattedPrice` in `pt-BR` BRL, `isLowStock`).
3. **Error Handling:** Always pass errors to `next(error)` in async handlers so `errorHandler` formats localized responses (`pt-br` / `en-us`).