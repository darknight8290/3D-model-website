
import express from 'express'

import {
  getBlogs,
  createBlog,
  updateBlog,
  deleteBlog,
} from '../controllers/adminBlogController.js'

import {
  protectAdmin,
  allowRoles,
} from '../middleware/authMiddleware.js'

const router = express.Router()

// All blog management routes require admin authentication
router.use(protectAdmin, allowRoles('admin'))

router.get('/', getBlogs)
router.post('/', createBlog)
router.patch('/:id', updateBlog)
router.delete('/:id', deleteBlog)

export default router
