
import mongoose from 'mongoose'
import Blog from '../models/Blog.js'

export const getBlogs = async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1)
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10))
    const search = String(req.query.search || '').trim()

    const filter = {}

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ]
    }

    if (req.query.published === 'true') {
      filter.isPublished = true
    } else if (req.query.published === 'false') {
      filter.isPublished = false
    }

    const [blogs, total] = await Promise.all([
      Blog.find(filter)
        .sort({ order: 1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Blog.countDocuments(filter),
    ])

    res.status(200).json({
      ok: true,
      blogs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    next(error)
  }
}

export const createBlog = async (req, res, next) => {
  try {
    const blog = await Blog.create(req.body)

    res.status(201).json({
      ok: true,
      message: 'Blog created successfully.',
      blog,
    })
  } catch (error) {
    next(error)
  }
}

export const updateBlog = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        ok: false,
        message: 'Invalid blog ID.',
      })
    }

    const blog = await Blog.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      },
    )

    if (!blog) {
      return res.status(404).json({
        ok: false,
        message: 'Blog not found.',
      })
    }

    res.status(200).json({
      ok: true,
      message: 'Blog updated successfully.',
      blog,
    })
  } catch (error) {
    next(error)
  }
}

export const deleteBlog = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        ok: false,
        message: 'Invalid blog ID.',
      })
    }

    const blog = await Blog.findByIdAndDelete(req.params.id)

    if (!blog) {
      return res.status(404).json({
        ok: false,
        message: 'Blog not found.',
      })
    }

    res.status(200).json({
      ok: true,
      message: 'Blog deleted successfully.',
    })
  } catch (error) {
    next(error)
  }
}
