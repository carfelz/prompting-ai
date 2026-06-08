# RTCE Prompt Generator — Project Context

## Overview

This is a **full-stack monolithic application** that generates AI-optimized prompts using the RTCE Framework (Role, Task, Context, Expectation). It integrates a React frontend (Vite) with an Express backend using Prisma ORM and a PostgreSQL database.

## Architecture

- **Smart Component Pattern**: Feature components (PromptForm, PromptOutput, etc.) serve as containers managing state/calls while leveraging Shadcn UI primitives for rendering.
- **State Management**: React Context API (`AuthContext`, `PromptContext`) manages user credentials and prompt generation states, sharing state across views.
- **Backend & Database**: An Express server interfaces with PostgreSQL using Prisma ORM to persist users, API keys, and generated prompts.
- **Security & Key Encryption**: User passwords are securely hashed using `bcryptjs` (salt + hash). Anthropic API keys are symmetrically encrypted using AES-256-CBC and stored in the PostgreSQL database.
- **API Integration**: Generates prompts by proxying requests through the Express backend to Anthropic (bypass direct browser requests for enhanced security). An XML parsing layer extracts prompt intent labels to categorize prompts in the database.
- **Interactive OpenAPI Documentation**: Served at `/api-docs` using `swagger-ui-express` and `swagger-jsdoc` for complete, interactive API visualization.
- **Educational Examples Dialog**: Displays framework rules and 3 instant copyable examples for Role, Task, Context, and Expectation fields.

## Key Decisions

| Decision | Rationale |
|---|---|
| Monolith Transformation | Combined frontend and backend in one repository to simplify local development, deployment, and testing. |
| Reversible Symmetric Key Encryption | API keys must be retrieved in plaintext to be sent to Anthropic's Claude API. Symmetric AES-256-CBC with a server-side `ENCRYPTION_KEY` provides security without compromising usability. |
| Password Salting & Hashing | Industry standard `bcryptjs` is used to store irreversibly hashed password credentials. |
| Simulated OAuth | Google OAuth Sign-In includes a simulated fallback so developers can test sign-in flow immediately without configuring cloud OAuth clients. |
| Hash Routing | Simulates SPA sub-pages (`#/`, `#/settings`, `#/settings/users`, `#/settings/prompts`) on the client for smooth tab navigation and editor rehydration. |
| Express & Prisma | Minimalist, fast, and fully type-safe backend stack using TypeScript. |
| pnpm | User-specified package manager. |

## Conventions

- **File naming**: camelCase for all files and directories (except server route entry points/schemas)
- **Component structure**: Each component in its own directory with `__tests__/` subdirectory
- **No `any` type**: Strict TypeScript throughout
- **Testing**: Vitest + React Testing Library with jsdom environment

## Model

Using `claude-sonnet-4-6` (Claude Sonnet 4.6) for prompt generation.
