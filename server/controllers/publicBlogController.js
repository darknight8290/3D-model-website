
import mongoose from 'mongoose'
import Blog from '../models/Blog.js'

// Get all published blogs for the public website
export const getPublishedBlogs = async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1)
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10))

    const filter = {
      isPublished: true,
    }

    const [blogs, total] = await Promise.all([
      Blog.find(filter)
        .select('-content')
        .sort({ publishedAt: -1, createdAt: -1 })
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

// Get one published blog by slug
export const getPublishedBlogBySlug = async (req, res, next) => {
  try {
    const slug = String(req.params.slug || '').trim().toLowerCase()

    const blog = await Blog.findOne({
      slug,
      isPublished: true,
    }).lean()

    if (!blog) {
      return res.status(404).json({
        ok: false,
        message: 'Blog not found.',
      })
    }

    res.status(200).json({
      ok: true,
      blog,
    })
  } catch (error) {
    next(error)
  }
}
