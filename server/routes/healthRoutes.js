import express from 'express'
import mongoose from 'mongoose'

const router = express.Router()

router.get('/', (req, res) => {
  res.json({
    ok: true,

    message: 'Backend is running',

    database:
      mongoose.connection.readyState === 1
        ? 'connected'
        : 'disconnected',
  })
})

export default router