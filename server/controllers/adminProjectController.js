
import Project from '../models/Project.js'

// GET all projects (Admin)
export const getProjects = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      published = '',
    } = req.query

    const pageNumber = Math.max(1, Number(page) || 1)
    const limitNumber = Math.min(50, Math.max(1, Number(limit) || 10))

    const filter = {}

    if (search.trim()) {
      const safeSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

      filter.$or = [
        { title: { $regex: safeSearch, $options: 'i' } },
        { tag: { $regex: safeSearch, $options: 'i' } },
      ]
    }

    if (published === 'true') filter.isPublished = true
    if (published === 'false') filter.isPublished = false

    const [projects, total] = await Promise.all([
      Project.find(filter)
        .sort({ order: 1, createdAt: -1 })
        .skip((pageNumber - 1) * limitNumber)
        .limit(limitNumber),

      Project.countDocuments(filter),
    ])

    res.status(200).json({
      ok: true,
      projects,
      pagination: {
        page: pageNumber,
        limit: limitNumber,
        total,
        totalPages: Math.ceil(total / limitNumber),
      },
    })
  } catch (error) {
    next(error)
  }
}

// CREATE project
export const createProject = async (req, res, next) => {
  try {
    const project = await Project.create(req.body)

    res.status(201).json({
      ok: true,
      message: 'Project created successfully.',
      project,
    })
  } catch (error) {
    next(error)
  }
}

// UPDATE project
export const updateProject = async (req, res, next) => {
  try {
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      },
    )

    if (!project) {
      return res.status(404).json({
        ok: false,
        message: 'Project not found.',
      })
    }

    res.status(200).json({
      ok: true,
      message: 'Project updated successfully.',
      project,
    })
  } catch (error) {
    next(error)
  }
}

// DELETE project
export const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id)

    if (!project) {
      return res.status(404).json({
        ok: false,
        message: 'Project not found.',
      })
    }

    res.status(200).json({
      ok: true,
      message: 'Project deleted successfully.',
    })
  } catch (error) {
    next(error)
  }
}
