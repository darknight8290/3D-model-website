
import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'

const app = express()

// Trust Render proxy
app.set('trust proxy', 1)

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
  })
)

app.use(express.json({ limit: '10kb' }))

// Rate limit: 5 submissions per visitor in 15 minutes
const contactLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    error: 'Too many messages. Please try again in 15 minutes.',
  },
})

// Contact form validation
const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name is too short')
    .max(80, 'Name is too long'),

  email: z
    .string()
    .trim()
    .pipe(z.email('Enter a valid email')),

  budget: z
    .string()
    .trim()
    .max(50)
    .optional(),

  message: z
    .string()
    .trim()
    .min(10, 'Message is too short')
    .max(2000, 'Message is too long'),
})

// MongoDB Enquiry Model
const Enquiry = mongoose.model(
  'Enquiry',
  new mongoose.Schema(
    {
      name: {
        type: String,
        required: true,
      },
      email: {
        type: String,
        required: true,
      },
      budget: {
        type: String,
        default: '',
      },
      message: {
        type: String,
        required: true,
      },
    },
    {
      timestamps: true,
    }
  )
)

// Send notification using Resend
async function sendNotification({ name, email, budget, message }) {
  const apiKey = process.env.RESEND_API_KEY
  const notifyEmail = process.env.NOTIFY_EMAIL
  const fromEmail = process.env.RESEND_FROM_EMAIL

  if (!apiKey) {
    throw new Error('RESEND_API_KEY is missing')
  }

  if (!notifyEmail) {
    throw new Error('NOTIFY_EMAIL is missing')
  }

  if (!fromEmail) {
    throw new Error('RESEND_FROM_EMAIL is missing')
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [notifyEmail],
      reply_to: email,
      subject: `New enquiry from ${name}`,
      text: [
        'NEW WEBSITE ENQUIRY',
        '',
        `Name: ${name}`,
        `Email: ${email}`,
        `Budget: ${budget || 'Not given'}`,
        '',
        'Message:',
        message,
      ].join('\n'),
    }),
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(
      data.message || data.error || `Resend failed: ${response.status}`
    )
  }

  console.log('Resend accepted email:', data.id)

  return data
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    message: 'Backend is running',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  })
})

// Contact form API
app.post('/api/contact', contactLimit, async (req, res) => {
  // Honeypot spam protection
  if (req.body?.website) {
    return res.status(201).json({ ok: true })
  }

  // Validate form data
  const result = contactSchema.safeParse(req.body ?? {})

  if (!result.success) {
    return res.status(400).json({
      error: result.error.issues[0].message,
    })
  }

  try {
    // First save enquiry in MongoDB
    const enquiry = await Enquiry.create(result.data)

    console.log('Enquiry saved:', enquiry._id.toString())

    // Then send notification email
    await sendNotification(result.data)

    return res.status(201).json({
      ok: true,
      message: 'Enquiry saved and notification accepted by Resend',
    })
  } catch (error) {
    console.error('Contact submission error:', error)

    return res.status(500).json({
      error:
        'Your enquiry could not be fully processed. Please try again later.',
    })
  }
})

// Global error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err)

  const status = err.status || 500

  res.status(status).json({
    error:
      status === 500
        ? 'Something went wrong. Please try again later.'
        : 'Invalid request.',
  })
})

// Connect MongoDB and start server
const PORT = process.env.PORT || 4000

try {
  await mongoose.connect(process.env.MONGODB_URI)

  console.log('Database connected')

  app.listen(PORT, () => {
    console.log(`API running on port ${PORT}`)
  })
} catch (error) {
  console.error('Server startup failed:', error)
  process.exit(1)
}
