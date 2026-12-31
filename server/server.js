
import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'

import connectDB from './config/db.js'

// Route imports
import contactRoutes from './routes/contactRoutes.js'
import healthRoutes from './routes/healthRoutes.js'
import authRoutes from './routes/authRoutes.js'

import adminEnquiryRoutes from './routes/adminEnquiryRoutes.js'
import adminProjectRoutes from './routes/adminProjectRoutes.js'
import adminBlogRoutes from './routes/adminBlogRoutes.js'

import teamRoutes from './routes/teamRoutes.js'

import publicProjectRoutes from './routes/publicProjectRoutes.js'
import publicBlogRoutes from './routes/publicBlogRoutes.js'

const app = express()

// Trust Render proxy
app.set('trust proxy', 1)

// Allowed frontend origins
const allowedOrigins = [
  'http://localhost:5173',
  ...(process.env.CLIENT_URL || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
]

// CORS configuration
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true)
      }

      return callback(new Error('Origin not allowed by CORS'))
    },
    credentials: true,
  })
)

// JSON middleware
app.use(express.json({ limit: '10kb' }))

// Cookie middleware
app.use(cookieParser())

// API routes
app.use('/api/contact', contactRoutes)
app.use('/api/health', healthRoutes)
app.use('/api/auth', authRoutes)

// Protected admin routes
app.use('/api/admin/enquiries', adminEnquiryRoutes)
app.use('/api/admin/projects', adminProjectRoutes)
app.use('/api/admin/blogs', adminBlogRoutes)

// Team routes (Public + Protected Admin)
app.use('/api/team', teamRoutes)

// Public website routes
app.use('/api/projects', publicProjectRoutes)
app.use('/api/blogs', publicBlogRoutes)

// Global error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err.message)

  const status = err.status || 500

  res.status(status).json({
    error:
      status === 500
        ? 'Something went wrong. Please try again later.'
        : 'Invalid request.',
  })
})

// Connect database and start server
const PORT = process.env.PORT || 4000

try {
  await connectDB()

  app.listen(PORT, () => {
    console.log(`API running on port ${PORT}`)
  })
} catch (error) {
  console.error('Server startup failed:', error)
  process.exit(1)
}
