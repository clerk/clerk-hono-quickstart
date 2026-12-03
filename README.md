<p align="center">
  <a href="https://clerk.com?utm_source=github&utm_medium=clerk_docs" target="_blank" rel="noopener noreferrer">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./public/light-logo.png">
      <img alt="Clerk logo" src="./public/dark-logo.png" height="64">
    </picture>
  </a>
</p>
<div align="center">
  <h1>Clerk and Hono Quickstart</h1>
  <a href="https://www.npmjs.com/package/@clerk/hono">
    <img alt="@clerk/hono downloads" src="https://img.shields.io/npm/dm/@clerk/hono" />
  </a>
  <a href="https://clerk.com/discord">
    <img alt="Discord" src="https://img.shields.io/discord/856971667393609759?color=7389D8&label&logo=discord&logoColor=ffffff" />
  </a>
  <a href="https://x.com/clerk">
    <img alt="Follow on X" src="https://img.shields.io/twitter/url.svg?label=%40clerk&style=social&url=https%3A%2F%2Fx.com%2Fclerk" />
  </a>
  <br />
  <br />
  <img alt="Clerk hero image" src="./public/hero.png">
</div>

## Introduction

Clerk is a developer-first authentication and user management solution. This quickstart uses [`@clerk/hono`](https://www.npmjs.com/package/@clerk/hono) in a Hono API running on Cloudflare Workers.

After running the example, you'll have learned how to:

- Install `@clerk/hono` and set your Clerk API keys as Worker bindings
- Add `clerkMiddleware()` to your application
- Protect a route using `getAuth()`
- Access the Clerk Backend API from a route
- Optionally verify Clerk webhooks

## Prerequisites

- Node.js 22.12 or later (this version of Wrangler requires it) and pnpm
- A [Cloudflare account](https://dash.cloudflare.com/sign-up)
- A [Clerk application](https://dashboard.clerk.com?utm_source=DevRel&utm_medium=docs&utm_campaign=templates&utm_content=clerk-hono-quickstart) with its Publishable Key and Secret Key

## Running the template

To run the example locally:

```sh
git clone https://github.com/clerk/clerk-hono-quickstart.git
cd clerk-hono-quickstart
pnpm install
cp .dev.vars.example .dev.vars
```

Replace the two placeholder values in `.dev.vars` with the keys from the [**API keys**](https://dashboard.clerk.com/~/api-keys) page of your Clerk application. Keep `.dev.vars` private; Git ignores it.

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
3. In the Clerk Dashboard, select **Send Example** for the deployed Worker's webhook endpoint. Clerk sends the request from its servers to the public Worker URL. To test `localhost:8787` instead, expose it through a public tunnel and use that tunnel URL for the webhook endpoint. A valid delivery returns `200` and `{"received":"<event-type>"}`. With the signing secret configured, an unsigned request returns `400`. A missing signing secret returns `500` so the configuration error is visible.

## How it works

[`src/index.ts`](./src/index.ts) installs `clerkMiddleware()` for all routes. `/protected` checks `getAuth(c).userId`; `/user` then uses the Clerk client on the Hono context. The optional webhook route verifies a signed Clerk event with `verifyWebhook()` from `@clerk/hono/webhooks`.

## Learn more

To learn more about Clerk and Hono, check out the following resources:

- [Clerk Documentation](https://clerk.com/docs?utm_source=DevRel&utm_medium=docs&utm_campaign=templates&utm_content=clerk-hono-quickstart)
- [Hono Cloudflare Workers guide](https://hono.dev/docs/getting-started/cloudflare-workers)
- [Cloudflare Workers secrets guide](https://developers.cloudflare.com/workers/configuration/secrets/)

## Found an issue?

If you have found an issue with the quickstart, please create an [issue](https://github.com/clerk/clerk-hono-quickstart/issues).

If it's a quick fix, such as a misspelled word or a broken link, feel free to skip creating an issue. Go ahead and create a [pull request](https://github.com/clerk/clerk-hono-quickstart/pulls) with the solution. 🚀

## Want to leave feedback?

Feel free to create an [issue](https://github.com/clerk/clerk-hono-quickstart/issues) with your feedback. Our team will take a look at it and get back to you as soon as we can!

## Connect with us

You can discuss ideas and meet others from the community in our [Discord](https://clerk.com/discord).

You can also follow [@clerk on X](https://x.com/clerk) for updates.
