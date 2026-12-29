import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import rateLimit from 'express-rate-limit'
import pg from 'pg'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'

const PORT = process.env.PORT || 5050
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const clientDist = path.join(__dirname, '..', 'client', 'dist')

// Database is optional: without it the API reports it can't store messages
// and the site offers the email fallback instead.
const pool = process.env.DATABASE_URL
  ? new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.PGSSL === 'true' ? { rejectUnauthorized: false } : false,
    })
  : null

async function initDb() {
  if (!pool) {
    console.warn('DATABASE_URL not set: contact messages will not be stored.')
    return
  }
  await pool.query(`
    CREATE TABLE IF NOT EXISTS contact_messages (
      id         SERIAL PRIMARY KEY,
      name       VARCHAR(100)  NOT NULL,
      email      VARCHAR(255)  NOT NULL,
      message    VARCHAR(5000) NOT NULL,
      created_at TIMESTAMPTZ   NOT NULL DEFAULT NOW()
    )
  `)
  console.log('PostgreSQL connected, contact_messages table ready.')
}

const app = express()
app.set('trust proxy', 1)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        'font-src': ["'self'", 'https://fonts.gstatic.com'],
        'script-src': ["'self'", "'unsafe-inline'"],
      },
    },
  }),
)
if (process.env.CORS_ORIGIN) app.use(cors({ origin: process.env.CORS_ORIGIN }))
app.use(express.json({ limit: '20kb' }))

app.get('/api/health', async (_req, res) => {
  let db = 'not configured'
  if (pool) {
    try {
      await pool.query('SELECT 1')
      db = 'ok'
    } catch {
      db = 'unreachable'
    }
  }
  res.json({ status: 'ok', db })
})

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many messages. Please try again later.' },
})

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

app.post('/api/contact', contactLimiter, async (req, res) => {
  const { name, email, message, company } = req.body ?? {}

  // Honeypot field filled in: almost certainly a bot, so pretend it worked
  if (company) return res.status(201).json({ ok: true })

  const clean = {
    name: typeof name === 'string' ? name.trim() : '',
    email: typeof email === 'string' ? email.trim().toLowerCase() : '',
    message: typeof message === 'string' ? message.trim() : '',
  }
  const errors = {}
  if (clean.name.length < 2 || clean.name.length > 100) errors.name = 'Name must be 2–100 characters.'
  if (!EMAIL_RE.test(clean.email) || clean.email.length > 255) errors.email = 'Enter a valid email.'
  if (clean.message.length < 10 || clean.message.length > 5000) errors.message = 'Message must be 10–5000 characters.'
  if (Object.keys(errors).length) return res.status(400).json({ errors })

  if (!pool) return res.status(503).json({ error: 'Message storage is not configured.' })

  try {
    await pool.query('INSERT INTO contact_messages (name, email, message) VALUES ($1, $2, $3)', [
      clean.name,
      clean.email,
      clean.message,
    ])
    res.status(201).json({ ok: true })
  } catch (err) {
    console.error('Failed to save contact message:', err.message)
    res.status(500).json({ error: 'Could not save your message.' })
  }
})

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }))

// In production, serve the built React site from the same server
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist, { maxAge: '7d', index: false }))
  app.get('*', (_req, res) => res.sendFile(path.join(clientDist, 'index.html')))
}

initDb()
  .catch((err) => console.error('Database setup failed:', err.message))
  .finally(() => app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`)))
