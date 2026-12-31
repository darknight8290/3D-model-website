
import express from 'express'

import {
  getPublishedProjects,
} from '../controllers/publicProjectController.js'

const router = express.Router()

// Public route: Get all published projects
router.get('/', getPublishedProjects)

export default router
