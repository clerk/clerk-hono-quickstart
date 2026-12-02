import { clerkMiddleware, getAuth } from '@clerk/hono'
import { verifyWebhook } from '@clerk/hono/webhooks'
import { Hono } from 'hono'
import { env } from 'hono/adapter'

type Bindings = {
  CLERK_PUBLISHABLE_KEY: string
  CLERK_SECRET_KEY: string
  CLERK_WEBHOOK_SIGNING_SECRET?: string
}

const app = new Hono<{ Bindings: Bindings }>()

app.use('*', clerkMiddleware())

app.get('/', (c) => c.json({ ok: true }))

app.get('/protected', (c) => {
  const { userId } = getAuth(c)
  return userId ? c.json({ userId }) : c.json({ error: 'Unauthorized' }, 401)
})

app.get('/user', async (c) => {
  const { userId } = getAuth(c)
  if (!userId) return c.json({ error: 'Unauthorized' }, 401)

  const user = await c.get('clerk').users.getUser(userId)
  return c.json({ userId: user.id })
})

app.post('/webhooks/clerk', async (c) => {
  const signingSecret = env<Bindings>(c).CLERK_WEBHOOK_SIGNING_SECRET
  if (!signingSecret) return c.json({ error: 'Webhook signing secret is not configured' }, 500)

  try {
    const event = await verifyWebhook(c, {
      signingSecret,
    })
    return c.json({ received: event.type })
  } catch {
    return c.json({ error: 'Invalid webhook' }, 400)
  }
})

export default app
