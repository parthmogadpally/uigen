# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Initial setup (installs deps, generates Prisma client, runs migrations)
npm run setup

# Development server (uses Turbopack + node-compat shim)
npm run dev

# Build for production
npm run build

# Run tests
npm test

# Run a single test file
npx vitest src/lib/__tests__/file-system.test.ts

# Lint
npm run lint

# Reset database
npm run db:reset
```

Environment requires `ANTHROPIC_API_KEY` in `.env` (optional — app falls back to a mock model if absent). `JWT_SECRET` is also required for auth.

## Architecture

UIGen is an AI-powered React component generator. Users describe components in a chat interface; Claude generates code into a **virtual file system** (in-memory, never written to disk), which is immediately rendered in a sandboxed iframe preview.

### Request flow

1. User types in `MessageInput` → `ChatProvider` (context) calls Vercel AI SDK's `useChat` → POST `/api/chat`
2. `/api/chat/route.ts` streams a response from Claude (`claude-haiku-4-5` or `MockLanguageModel`) with two tools available:
   - `str_replace_editor` — view/create/edit files in the virtual FS
   - `file_manager` — file management operations
3. Tool call results mutate the virtual file system held in `FileSystemContext`
4. `PreviewFrame` detects the change, transpiles JSX via **Babel Standalone** in-browser, builds an import map + preview HTML, and injects it into an iframe
5. For authenticated users, chat messages + serialized FS state are persisted to SQLite via Prisma server actions after each turn

### Key modules

| Path | Role |
|------|------|
| `src/app/main-content.tsx` | Root UI layout: left chat panel (35%) + right preview/code panels |
| `src/app/api/chat/route.ts` | Streaming AI chat endpoint; registers tools against the virtual FS |
| `src/lib/file-system.ts` | In-memory virtual FS (tree structure, JSON-serializable) |
| `src/lib/contexts/file-system-context.tsx` | React context wrapping the virtual FS; all components read/write through here |
| `src/lib/contexts/chat-context.tsx` | Wraps Vercel AI SDK `useChat`; owns message state |
| `src/lib/provider.ts` | Returns real `anthropic("claude-haiku-4-5")` or `MockLanguageModel` based on env |
| `src/lib/transform/jsx-transformer.ts` | `createImportMap()` + `createPreviewHTML()` for iframe rendering |
| `src/lib/tools/` | Claude tool implementations (`str-replace.ts`, `file-manager.ts`) |
| `src/lib/prompts/generation.tsx` | System prompt sent to Claude |
| `src/actions/` | Next.js Server Actions for auth (`signUp`/`signIn`/`signOut`) and project CRUD |
| `src/lib/auth.ts` | JWT session helpers using `jose`; cookie is HTTP-only, 7-day expiry |
| `prisma/schema.prisma` | Two models: `User` and `Project` (messages + FS state stored as JSON strings) |

### Database

SQLite via Prisma. `Project.messages` and `Project.data` are JSON-serialized strings (chat history and virtual FS snapshot respectively). After changing the schema run `npx prisma migrate dev`.

### Preview rendering

`PreviewFrame` (iframe) receives serialized FS state, picks the entry point (`App.jsx`/`App.tsx`/`index.jsx`/etc.), transpiles with Babel Standalone, and constructs a self-contained HTML document with an inline import map pointing to CDN-hosted React/ReactDOM. No bundler is involved at runtime.

### Auth

JWT stored in an HTTP-only cookie. `middleware.ts` guards `/api/projects/*` and `/api/filesystem/*`. Anonymous users can use the app; their work is tracked via `anon-work-tracker.ts` and can be saved upon sign-up.

### Testing

Tests live next to the code in `__tests__/` subdirectories. The test runner is **Vitest** with `@testing-library/react`. Config is in `vitest.config.mts`.
