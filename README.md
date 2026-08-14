# Donezo

A small Next.js 16.3 App Router todo app used to demonstrate `@next-community/adapter-k8s`.

- Shoo Google authentication with server-side ES256/JWKS verification
- HTTP-only application session
- User-scoped PostgreSQL CRUD
- Server Components, Server Actions, a dynamic task page, and a Next.js 16 `proxy.ts`
- Cache Components with partial prerendering and shared Dragonfly invalidation

The Kubernetes target is `adapter-demo.davidhome.ro`, release `donezo`, namespace
`adapter-demo`, on the `admin@kubernetes` context. Runtime secrets are referenced by name and
never committed to this repository.

## Local development

Copy `.env.example` to `.env.local`, point `DATABASE_URL` at PostgreSQL, then run:

```sh
npm install
npm run dev
```
