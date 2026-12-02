# Clerk + Hono Quickstart

A small Hono API using the published [`@clerk/hono`](https://www.npmjs.com/package/@clerk/hono) SDK on Cloudflare Workers, Node.js, or Bun. All three runtimes use the same routes: a public route, a protected route, Backend API access, and optional webhook verification.

## Prerequisites

- Node.js 22.12 or later and npm for installation and the Worker or Node.js runtime
- [Bun](https://bun.sh/) if you want to run the Bun runtime
- A [Cloudflare account](https://dash.cloudflare.com/sign-up) if you want to deploy the Worker
- A [Clerk application](https://dashboard.clerk.com/) with its Publishable Key and Secret Key

## Run locally

```sh
git clone https://github.com/clerk/clerk-hono-quickstart.git
cd clerk-hono-quickstart
npm install
cp .dev.vars.example .dev.vars
```

Replace the two placeholder values in `.dev.vars` with the keys from the **API keys** page of your Clerk application. Keep `.dev.vars` private; it is ignored by Git.

Run the typecheck, then start your preferred runtime:

| Runtime | Command | Local URL |
| --- | --- | --- |
| Cloudflare Workers | `npm run dev` | `http://localhost:8787` |
| Node.js | `npm run dev:node` | `http://localhost:3000` |
| Bun | `npm run dev:bun` | `http://localhost:3000` |

```sh
npm run typecheck
```

The Worker reads `.dev.vars` as local bindings. The Node.js and Bun commands load the same file into their process environment. Open your runtime's local URL. `/` returns `{"ok":true}`; without a session token, `/protected` and `/user` return `401`.

To test a signed-in request, obtain a fresh session token from a frontend signed in to the **same Clerk application**. Send it as a Bearer token to `/protected` and `/user`:

```sh
curl -i http://localhost:8787/protected -H 'Authorization: Bearer <session-token>'
curl -i http://localhost:8787/user -H 'Authorization: Bearer <session-token>'
```

Use port `3000` instead of `8787` for Node.js or Bun.

Both routes return `200` with a user ID. `/user` also calls `c.get('clerk').users.getUser(userId)` to verify Backend API access. Session tokens expire quickly; get a new one if either request returns `401`. If you do not have a frontend for this Clerk application, follow [Clerk's backend-only testing flow](https://clerk.com/docs/guides/development/testing/overview) to create a test user, session, and session token.

## Deploy the Worker

Deploy the Worker, then add its two required secrets. `.dev.vars` is **local only** and is not included in a deployment. The first deployment cannot serve requests successfully until both secrets are added.

```sh
npm run deploy
npx wrangler secret put CLERK_SECRET_KEY
npx wrangler secret put CLERK_PUBLISHABLE_KEY
```

Wrangler prompts for each value and deploys the updated Worker version. After both secrets are set, open the `workers.dev` URL printed by Wrangler. The same public and protected routes are available there. Use a session token from the Clerk application whose keys you configured to test the signed-in routes.

## Optional: verify Clerk webhooks

1. In the Clerk Dashboard, create a webhook endpoint at your deployed Worker's `/webhooks/clerk` URL, or use a tunnel to reach your local Node.js or Bun server. Copy its signing secret.
2. Add `CLERK_WEBHOOK_SIGNING_SECRET="whsec_..."` to `.dev.vars` for local development. For the deployed Worker, run `npx wrangler secret put CLERK_WEBHOOK_SIGNING_SECRET` and enter the same secret.
3. Select **Send Example** in the webhook dashboard. A valid delivery returns `200` and `{"received":"<event-type>"}`. With the signing secret configured, an unsigned request returns `400`. A missing signing secret returns `500` so the configuration error is visible.

## How it works

[`src/index.ts`](./src/index.ts) installs `clerkMiddleware()` for all routes. `/protected` checks `getAuth(c).userId`; `/user` then uses the Clerk client on the Hono context. The optional webhook route verifies a signed Clerk event with `verifyWebhook()` from `@clerk/hono/webhooks`. Hono's `env(c)` reads the webhook secret from Worker bindings or the Node.js/Bun process environment. [`src/node.ts`](./src/node.ts) supplies the Node.js HTTP server; Workers and Bun run the app exported from `src/index.ts` directly.

For framework setup, see the [Hono Cloudflare Workers guide](https://hono.dev/docs/getting-started/cloudflare-workers). For binding and secret behavior, see [Cloudflare's secrets guide](https://developers.cloudflare.com/workers/configuration/secrets/).
