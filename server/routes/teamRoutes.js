
import express from 'express'

import {
  getAllTeamMembers,
  getPublicTeamMembers,
  createTeamMember,
  updateTeamMember,
  deleteTeamMember,
} from '../controllers/teamController.js'

import { protectAdmin } from '../middleware/authMiddleware.js'

const router = express.Router()

// Public website
router.get('/public', getPublicTeamMembers)

// Admin protected routes
router.get('/', protectAdmin, getAllTeamMembers)
router.post('/', protectAdmin, createTeamMember)
router.put('/:id', protectAdmin, updateTeamMember)
router.delete('/:id', protectAdmin, deleteTeamMember)

export default router
