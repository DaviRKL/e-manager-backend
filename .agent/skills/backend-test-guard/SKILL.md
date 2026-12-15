---
name: backend-test-guard
description: Guides writing and running API integration and unit tests with Vitest and Supertest for Express + Mongoose endpoints. Use when implementing or updating features, business rules, or bug fixes.
---

# Backend Test Guard Skill

## Verification Checklist
1. Test happy paths (`201` on create, `200` on list/get/update, `204` on delete).
2. Test business rules & edge cases:
   - Duplicate SKU returns `409`.
   - Invalid payload (`price <= 0`, negative/non-integer `quantity`, missing `sku`) returns `400`.
   - Non-existent ID returns `404`; malformed ObjectId returns `400`.
   - Pagination (`page`, `limit`), `search`, `category`, and `lowStock` filter return expected items and `meta`.
3. Verify localized error messages (`pt-br` and `en-us`) via `Accept-Language` or `?lang=`.
4. Ensure no `any` types are introduced in test helpers or mocks.