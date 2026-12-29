import express from 'express'
import { createContact } from '../controllers/contactController.js'
import { contactLimit } from '../middleware/rateLimiter.js'

const router = express.Router()

router.post('/', contactLimit, createContact)

export default router