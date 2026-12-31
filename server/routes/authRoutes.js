
import express from 'express'

import {
  login,
  logout,
  getSession,
} from '../controllers/authController.js'

import { protectAdmin } from '../middleware/authMiddleware.js'

const router = express.Router()

// Admin login
router.post('/login', login)

// Admin logout
router.post('/logout', logout)

// Check logged-in admin session
router.get('/session', protectAdmin, getSession)

export default router
