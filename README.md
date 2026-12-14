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

Clerk is a developer-first authentication and user management solution. This quickstart uses [`@clerk/hono`](https://www.npmjs.com/package/@clerk/hono) in a Hono API. Run it on Node.js by default, or use the same app on Cloudflare Workers or Bun.

After running the example, you'll have learned how to:

- Install `@clerk/hono` and configure your Clerk API keys
- Add `clerkMiddleware()` to your application
- Protect a route using `getAuth()`
- Access the Clerk Backend API from a route
- Optionally verify Clerk webhooks

## Prerequisites

- Node.js 22.12 or later and pnpm
- A [Clerk application](https://dashboard.clerk.com?utm_source=DevRel&utm_medium=docs&utm_campaign=templates&utm_content=clerk-hono-quickstart) with its Publishable Key and Secret Key
- For the optional runtimes: [Bun](https://bun.sh/docs/installation) or a [Cloudflare account](https://dash.cloudflare.com/sign-up)

## Running the template

To run the example locally:

```sh
git clone https://github.com/clerk/clerk-hono-quickstart.git
cd clerk-hono-quickstart
pnpm install
cp .env.example .env
```

Replace the two placeholder values in `.env` with the keys from the [**API keys**](https://dashboard.clerk.com/~/api-keys) page of your Clerk application. Keep `.env` private; Git ignores it.

```sh
pnpm run typecheck
pnpm run dev
```

This starts the Node.js server in watch mode and logs `Server is running on http://localhost:3000`. Open that URL to see `{"ok":true}`. Without a session token, `/protected` and `/user` return `401`.

To use another runtime, stop the server and run one of these commands. All three use the same `src/app.ts` app and local `.env` file.

| Runtime | Command | Local URL |
| --- | --- | --- |
| Node.js (default) | `pnpm run dev` or `pnpm run dev:node` | `http://localhost:3000` |
| Cloudflare Workers | `pnpm run dev:workers` | `http://localhost:8787` |
| Bun | `pnpm run dev:bun` | `http://localhost:3000` |

Wrangler reads `.env` when there's no `.dev.vars` file. Restart the server after changing `.env`.

To run Node.js without watch mode, compile the app to `dist/` and start it:

```sh
pnpm run build
pnpm run start
```

`start` loads `.env` when it exists. Without one, it reads the keys from the environment, as on a host that sets them for you.

To test a signed-in request, get a fresh session token from a frontend signed in to the **same Clerk application**. Send it as a Bearer token to `/protected` and `/user`:

```sh
curl -i http://localhost:3000/protected -H 'Authorization: Bearer <session-token>'
curl -i http://localhost:3000/user -H 'Authorization: Bearer <session-token>'
```

If you started Workers, use port `8787` instead. Both routes return `200` with a user ID. `/user` also calls `c.get('clerk').users.getUser(userId)` to verify Backend API access. Session tokens expire quickly; get a new one if either request returns `401`. If you don't have a frontend for this Clerk application, follow [Clerk's backend-only testing flow](https://clerk.com/docs/guides/development/testing/overview) to create a test user, session, and session token.

## Deploy to Cloudflare Workers

Deploy the Worker, then add its two required secrets. `.env` is **local only**, and Wrangler doesn't deploy it. The first deployment can't serve requests until you add both secrets.

```sh
pnpm run deploy
pnpm exec wrangler secret put CLERK_SECRET_KEY
pnpm exec wrangler secret put CLERK_PUBLISHABLE_KEY
```

Wrangler prompts for each value and deploys the updated Worker version. After you set both secrets, open the `workers.dev` URL that Wrangler prints. The same public and protected routes are available there. Use a session token from the Clerk application whose keys you configured to test the signed-in routes.

## Optional: verify Clerk webhooks

1. In the Clerk Dashboard, create a webhook endpoint at `https://<your-public-url>/webhooks/clerk` and copy its signing secret. Your public URL can be a deployed Worker or a tunnel to your local server.
2. Add `CLERK_WEBHOOK_SIGNING_SECRET="whsec_..."` to `.env` for local development, then restart the server. For a deployed Worker, run `pnpm exec wrangler secret put CLERK_WEBHOOK_SIGNING_SECRET` and enter the same secret.
3. In the Clerk Dashboard, select **Send Example** for that endpoint. Clerk sends the request from its servers, so it can't reach `localhost` directly. A valid delivery returns `200` and `{"received":"<event-type>"}`. An unsigned request returns `400`; check the server logs for the verification error.

## How it works

[`src/app.ts`](./src/app.ts) defines the shared Hono app and installs `clerkMiddleware()` for all routes. `/protected` checks `getAuth(c).userId`; `/user` then uses the Clerk client on the Hono context. The optional webhook route verifies a signed Clerk event with `verifyWebhook()` from `@clerk/hono/webhooks`. [`src/index.ts`](./src/index.ts) runs that app on Node.js with `@hono/node-server`, the same layout as the Node.js template from `create-hono`. Workers and Bun load `src/app.ts` directly.

## Learn more

To learn more about Clerk and Hono, check out the following resources:

- [Clerk Documentation](https://clerk.com/docs?utm_source=DevRel&utm_medium=docs&utm_campaign=templates&utm_content=clerk-hono-quickstart)
- [Hono Node.js guide](https://hono.dev/docs/getting-started/nodejs)
- [Hono Cloudflare Workers guide](https://hono.dev/docs/getting-started/cloudflare-workers)
- [Hono Bun guide](https://hono.dev/docs/getting-started/bun)
- [Cloudflare Workers secrets guide](https://developers.cloudflare.com/workers/configuration/secrets/)

## Found an issue?

If you have found an issue with the quickstart, please create an [issue](https://github.com/clerk/clerk-hono-quickstart/issues).

If it's a quick fix, such as a misspelled word or a broken link, feel free to skip creating an issue. Go ahead and create a [pull request](https://github.com/clerk/clerk-hono-quickstart/pulls) with the solution. 🚀

## Want to leave feedback?

Feel free to create an [issue](https://github.com/clerk/clerk-hono-quickstart/issues) with your feedback. Our team will take a look at it and get back to you as soon as we can!

## Connect with us

You can discuss ideas and meet others from the community in our [Discord](https://clerk.com/discord).

You can also follow [@clerk on X](https://x.com/clerk) for updates.
