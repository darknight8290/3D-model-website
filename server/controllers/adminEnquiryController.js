
import mongoose from 'mongoose'
import Enquiry from '../models/Enquiry.js'

// GET: Fetch enquiries with search, filter and pagination
export const getEnquiries = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1)
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10))
    const skip = (page - 1) * limit

    const { search, status } = req.query

    const filter = {}

    if (status) {
      if (!['new', 'contacted', 'completed'].includes(status)) {
        return res.status(400).json({
          error: 'Invalid enquiry status.',
        })
      }

      filter.status = status
    }

    if (search && typeof search === 'string') {
      const safeSearch = search.trim().slice(0, 100)
      const escapedSearch = safeSearch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

      filter.$or = [
        { name: { $regex: escapedSearch, $options: 'i' } },
        { email: { $regex: escapedSearch, $options: 'i' } },
      ]
    }

    const [enquiries, total] = await Promise.all([
      Enquiry.find(filter)
        .select('name email budget message status createdAt updatedAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Enquiry.countDocuments(filter),
    ])

    // Older enquiries created before the status field existed
    // are displayed as "new".
    const results = enquiries.map((enquiry) => ({
      ...enquiry,
      status: enquiry.status || 'new',
    }))

    return res.status(200).json({
      ok: true,
      enquiries: results,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Fetch enquiries error:', error.message)

    return res.status(500).json({
      error: 'Unable to fetch enquiries.',
    })
  }
}

// PATCH: Update enquiry status
export const updateEnquiryStatus = async (req, res) => {
  try {
    const { id } = req.params
    const { status } = req.body

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        error: 'Invalid enquiry ID.',
      })
    }

    if (!['new', 'contacted', 'completed'].includes(status)) {
      return res.status(400).json({
        error: 'Invalid enquiry status.',
      })
    }

    const enquiry = await Enquiry.findByIdAndUpdate(
      id,
      { $set: { status } },
      {
        new: true,
        runValidators: true,
      }
    )

    if (!enquiry) {
      return res.status(404).json({
        error: 'Enquiry not found.',
      })
    }

    return res.status(200).json({
      ok: true,
      message: 'Enquiry status updated.',
      enquiry,
    })
  } catch (error) {
    console.error('Update enquiry status error:', error.message)

    return res.status(500).json({
      error: 'Unable to update enquiry status.',
    })
  }
}

