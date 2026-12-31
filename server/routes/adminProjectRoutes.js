
import express from 'express'

import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
} from '../controllers/adminProjectController.js'

import {
  protectAdmin,
  allowRoles,
} from '../middleware/authMiddleware.js'

const router = express.Router()

// All project routes require admin authentication
router.use(protectAdmin)
router.use(allowRoles('admin'))

// Get all projects
router.get('/', getProjects)

// Create project
router.post('/', createProject)

// Update project
router.patch('/:id', updateProject)

// Delete project
router.delete('/:id', deleteProject)

export default router
