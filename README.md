# Clerk + Hono Quickstart

A small Hono API using the published [`@clerk/hono`](https://www.npmjs.com/package/@clerk/hono) SDK on Cloudflare Workers. It shows a public route, a protected route, access to Clerk's Backend API, and optional webhook verification.

## Prerequisites

- Node.js 22.12 or later (this version of Wrangler requires it) and pnpm
- A [Cloudflare account](https://dash.cloudflare.com/sign-up)
- A [Clerk application](https://dashboard.clerk.com/) with its Publishable Key and Secret Key

## Run locally

```sh
git clone https://github.com/clerk/clerk-hono-quickstart.git
cd clerk-hono-quickstart
pnpm install
cp .dev.vars.example .dev.vars
```

Replace the two placeholder values in `.dev.vars` with the keys from the **API keys** page of your Clerk application. Keep `.dev.vars` private; Git ignores it.

```sh
pnpm run typecheck
pnpm run dev
```

Open `http://localhost:8787/`. It returns `{"ok":true}`. Without a session token, `http://localhost:8787/protected` and `http://localhost:8787/user` return `401`.

To test a signed-in request, get a fresh session token from a frontend signed in to the **same Clerk application**. Send it as a Bearer token to `/protected` and `/user`:

```sh
curl -i http://localhost:8787/protected -H 'Authorization: Bearer <session-token>'
curl -i http://localhost:8787/user -H 'Authorization: Bearer <session-token>'
```

Both routes return `200` with a user ID. `/user` also calls `c.get('clerk').users.getUser(userId)` to verify Backend API access. Session tokens expire quickly; get a new one if either request returns `401`. If you don't have a frontend for this Clerk application, follow [Clerk's backend-only testing flow](https://clerk.com/docs/guides/development/testing/overview) to create a test user, session, and session token.

## Deploy

Deploy the Worker, then add its two required secrets. `.dev.vars` is **local only**, and Wrangler doesn't deploy it. The first deployment can't serve requests until you add both secrets.

```sh
pnpm run deploy
pnpm exec wrangler secret put CLERK_SECRET_KEY
pnpm exec wrangler secret put CLERK_PUBLISHABLE_KEY
```

Wrangler prompts for each value and deploys the updated Worker version. After you set both secrets, open the `workers.dev` URL that Wrangler prints. The same public and protected routes are available there. Use a session token from the Clerk application whose keys you configured to test the signed-in routes.

## Optional: verify Clerk webhooks

1. In the Clerk Dashboard, create a webhook endpoint at `https://<your-worker-url>/webhooks/clerk` and copy its signing secret.
2. Add `CLERK_WEBHOOK_SIGNING_SECRET="whsec_..."` to `.dev.vars` for local development, then restart `pnpm run dev` so Wrangler loads it. For the deployed Worker, run `pnpm exec wrangler secret put CLERK_WEBHOOK_SIGNING_SECRET` and enter the same secret.
3. Select **Send Example** in the webhook dashboard. A valid delivery returns `200` and `{"received":"<event-type>"}`. With the signing secret configured, an unsigned request returns `400`. A missing signing secret returns `500` so the configuration error is visible.

## How it works

[`src/index.ts`](./src/index.ts) installs `clerkMiddleware()` for all routes. `/protected` checks `getAuth(c).userId`; `/user` then uses the Clerk client on the Hono context. The optional webhook route verifies a signed Clerk event with `verifyWebhook()` from `@clerk/hono/webhooks`.

For framework setup, see the [Hono Cloudflare Workers guide](https://hono.dev/docs/getting-started/cloudflare-workers). For binding and secret behavior, see [Cloudflare's secrets guide](https://developers.cloudflare.com/workers/configuration/secrets/).
