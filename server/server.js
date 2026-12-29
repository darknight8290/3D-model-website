import express from 'express'
import cors from 'cors'
import connectDB from './config/db.js'

import contactRoutes from './routes/contactRoutes.js'
import healthRoutes from './routes/healthRoutes.js'

const app = express()

// Trust Render proxy
app.set('trust proxy', 1)

// CORS middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
  })
)

// JSON middleware
app.use(express.json({ limit: '10kb' }))

// API routes
app.use('/api/contact', contactRoutes)
app.use('/api/health', healthRoutes)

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