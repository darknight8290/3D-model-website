import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'

const app = express()
app.set('trust proxy', 1) // needed on Render, to see each visitor's real IP
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }))
app.use(express.json({ limit: '10kb' }))

// one visitor can send 5 requests in 15 minutes
const contactLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: { error: 'Too many messages. Please try again in 15 minutes.' },
})

const contactSchema = z.object({
  name: z.string('Name is required').trim().min(2, 'Name is too short').max(80),
  email: z.string('Email is required').trim().pipe(z.email('Enter a valid email')),
  budget: z.string().trim().max(50).optional(),
  message: z.string('Message is required').trim().min(10, 'Message is too short').max(2000),
})

const Enquiry = mongoose.model('Enquiry', new mongoose.Schema(
  { name: String, email: String, budget: String, message: String },
  { timestamps: true },
))

// sends the email to you
async function sendNotification({ name, email, budget, message }) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'onboarding@resend.dev',
      to: process.env.NOTIFY_EMAIL,
      reply_to: email,
      subject: `New enquiry from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\nBudget: ${budget || 'Not given'}\n\n${message}`,
    }),
  })
  if (!response.ok) throw new Error(await response.text())
}

app.get('/api/health', (req, res) => res.json({ ok: true }))

app.post('/api/contact', contactLimit, async (req, res) => {
  // hidden field filled in = bot: pretend it worked, save nothing
  if (req.body?.website) return res.status(201).json({ ok: true })

  const result = contactSchema.safeParse(req.body ?? {})
  if (!result.success) {
    return res.status(400).json({ error: result.error.issues[0].message })
  }
  await Enquiry.create(result.data)
  sendNotification(result.data).catch((err) => console.error('Email failed:', err.message))
  res.status(201).json({ ok: true })
})

app.use((err, req, res, next) => {
  const status = err.status || 500
  if (status === 500) console.error(err)
  res.status(status).json({ error: status === 500 ? 'Something went wrong' : 'Invalid request' })
})

await mongoose.connect(process.env.MONGODB_URI)
console.log('Database connected')
app.listen(process.env.PORT || 4000, () => console.log('API running'))