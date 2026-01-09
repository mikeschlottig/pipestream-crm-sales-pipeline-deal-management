# Cloudflare Workers Chat Demo

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mikeschlottig/pipestream-crm-sales-pipeline-deal-management)

A full-stack, production-ready chat application built on Cloudflare Workers. This demo showcases **multi-tenant state management** using **Durable Objects** for users, chat boards, and messages. Each entity (User, ChatBoard) gets its own Durable Object instance with automatic indexing for efficient listing and pagination.

## ✨ Key Features

- **Durable Objects for Entities**: One DO per User/ChatBoard with built-in versioning, CAS, and concurrent mutation safety.
- **Indexed Listing**: Prefix-based indexes for paginated queries without external databases.
- **Full CRUD Operations**: Create, read, update, delete users/chats/messages with bulk operations.
- **React + TypeScript Frontend**: Modern UI with shadcn/ui, Tailwind CSS, TanStack Query, and React Router.
- **Serverless API**: Hono-based routes with CORS, logging, and error handling.
- **Type-Safe Shared Types**: Zero-downtime schema evolution across frontend/backend.
- **Theme Support**: Light/dark mode with localStorage persistence.
- **Production-Ready**: Error boundaries, client error reporting, and Cloudflare observability.

## 🛠️ Tech Stack

- **Backend**: Cloudflare Workers, Durable Objects, Hono
- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, shadcn/ui, Lucide React
- **Data**: Durable Objects (SQLite-backed storage), Indexed pagination
- **State**: TanStack Query, Zustand, Immer
- **Utilities**: clsx, tailwind-merge, date-fns, uuid
- **Dev Tools**: Bun, Wrangler, ESLint, TypeScript

## 🚀 Quick Start

### Prerequisites
- [Bun](https://bun.sh/) installed
- [Cloudflare Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install/) (`bunx wrangler@latest`)

### Installation
```bash
bun install
```

### Development
```bash
# Start dev server (frontend + worker proxy)
bun dev

# In another terminal, generate types from worker
bun run cf-typegen
```

Open [http://localhost:3000](http://localhost:3000) to view the app. API endpoints are available at `/api/*`.

### Build for Production
```bash
bun run build
bun run preview  # Local preview of built app
```

## 📚 Usage Examples

### API Endpoints
All responses follow `{ success: boolean, data?: T, error?: string }`.

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/users` | List users (supports `?cursor` & `?limit`) |
| `POST` | `/api/users` | Create user `{ name: string }` |
| `DELETE` | `/api/users/:id` | Delete user |
| `POST` | `/api/users/deleteMany` | Bulk delete `{ ids: string[] }` |
| `GET` | `/api/chats` | List chats (supports `?cursor` & `?limit`) |
| `POST` | `/api/chats` | Create chat `{ title: string }` |
| `GET` | `/api/chats/:chatId/messages` | List messages in chat |
| `POST` | `/api/chats/:chatId/messages` | Send message `{ userId: string, text: string }` |

### Frontend Structure
- `src/pages/HomePage.tsx`: Main chat UI (edit this to customize).
- `src/components/layout/AppLayout.tsx`: Optional sidebar layout.
- `src/lib/api-client.ts`: Typed API wrapper.

Extend entities in `worker/entities.ts` and routes in `worker/user-routes.ts`. Core utils (`worker/core-utils.ts`) handle DO storage/indexing automatically.

## ☁️ Deployment

Deploy to Cloudflare Workers in one command:

```bash
bun run deploy
```

This builds the frontend assets and deploys the Worker + Durable Objects.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mikeschlottig/pipestream-crm-sales-pipeline-deal-management)

**Post-Deployment**:
1. Configure custom domain in Wrangler dashboard.
2. Enable Durable Objects migration (`v1` tag included).
3. Monitor logs/observability in Cloudflare dashboard.

### Environment Variables
None required (uses DO storage). Bind custom KV/R2 via `wrangler.jsonc` if needed.

## 🧪 Testing & Linting
```bash
bun run lint
```

## 🤝 Contributing
1. Fork & clone.
2. `bun install`.
3. Make changes in `src/` (UI), `worker/user-routes.ts` (API), `worker/entities.ts` (DO logic).
4. Test locally with `bun dev`.
5. Submit PR.

**DO NOT** modify `worker/core-utils.ts`, `worker/index.ts`, or `wrangler.jsonc`—these power the multi-entity DO system.

## 📄 License
MIT License. See [LICENSE](LICENSE) for details.

---

Built with ❤️ by Cloudflare Workers Templates. Questions? [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/).