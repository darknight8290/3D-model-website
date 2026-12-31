
import express from 'express'

import {
  getEnquiries,
  updateEnquiryStatus,
} from '../controllers/adminEnquiryController.js'

import { protectAdmin, allowRoles } from '../middleware/authMiddleware.js'

const router = express.Router()

// Every route requires an authenticated admin
router.use(protectAdmin)

// Only admins can access enquiry management
router.use(allowRoles('admin'))

// GET: Fetch all enquiries
router.get('/', getEnquiries)

// PATCH: Update enquiry status
router.patch('/:id/status', updateEnquiryStatus)

export default router
