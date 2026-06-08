# Changelog

All notable changes to this project will be documented in this file.

## [1.0.0] - 2026-05-27

### Added
- **Monolithic Backend Structure**:
  - Express server bootstrapped at [server.ts](file:///Users/carlosfeliz/code/prompting-ai/server/server.ts) with middlewares for CORS, cookies, json, and routes.
  - Swagger/OpenAPI interactive endpoint documentation served at `/api-docs` using [swagger.ts](file:///Users/carlosfeliz/code/prompting-ai/server/utils/swagger.ts).
  - PostgreSQL database integration via Docker Compose [docker-compose.yml](file:///Users/carlosfeliz/code/prompting-ai/docker-compose.yml).
  - Prisma ORM schema at [schema.prisma](file:///Users/carlosfeliz/code/prompting-ai/prisma/schema.prisma) mapping models `User` and `Prompt` with cascading deletes.
- **Authentication**:
  - Password credentials signup, login, session checking (`/api/auth/me`), and logout endpoints.
  - Secure password hashing and salting using `bcryptjs`.
  - Google OAuth / Sign-in simulation logic (`/api/auth/google`) for seamless development.
  - User self-service full account deletion cascade (removes user info, API keys, and all saved prompts).
- **Security & Storage**:
  - Reversible symmetric API key encryption (`aes-256-cbc` with server-side `ENCRYPTION_KEY` variable) at [encryption.ts](file:///Users/carlosfeliz/code/prompting-ai/server/utils/encryption.ts).
  - Proxy endpoints for Anthropic prompt generation, avoiding exposure of API keys on the client.
- **State and Persistent UI**:
  - Client state synced to DB instead of browser `localStorage`.
  - Settings page tabs: API key setup, User profile management (supporting account deletion), and Prompts library browser.
  - Intent classification using XML tag wrapper parsing on prompt generation.
  - Interactive search and intent filtering in the prompt library.
  - Re-hydration action to restore library prompts back into the editor form.

## [0.1.0] - 2026-05-26

### Added
- Created `src/components/examplesDialog/examplesDialog.tsx` to display RTCE framework explanations and 3 custom examples for each field (Role, Task, Context, Expectation).
- Added unit tests for `ExamplesDialog` in `src/components/examplesDialog/__tests__/examplesDialog.test.tsx` checking rendering, closing, using, and copying examples.
- Added "Show Examples" button before each input in `PromptForm.tsx` (Role, Task, Context, Expectation) to open the examples modal.
- Added integration unit tests in `PromptForm.test.tsx` to verify "Show Examples" button rendering, opening the dialog, and applying examples to the form.

### Changed
- Updated the Anthropic messages API integration in `src/services/anthropicService.ts`:
  - Changed the Claude model to `claude-sonnet-4-6`.
  - Changed the default maximum tokens generated (`max_tokens`) to `1024`.
  - Restored `anthropic-dangerous-direct-browser-access: true` header to resolve CORS issues when making requests directly from browser (BYOK pattern/localhost).
- Updated unit tests in `src/services/__tests__/anthropicService.test.ts` to reflect the new model ID (`claude-sonnet-4-6`), `max_tokens: 1024`, and the restored headers.
- Updated integration tests in `src/__tests__/promptGeneration.integration.test.tsx` to use the updated model ID (`claude-sonnet-4-6`).
- Updated OpenAPI specification in `openapi.json` to keep the direct browser access header documented.
- Updated project context in `GEMINI.md` to reflect the active API integration headers.
