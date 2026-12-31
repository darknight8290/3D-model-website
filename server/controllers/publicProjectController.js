
import Project from '../models/Project.js'

// Get published projects for the public website
export const getPublishedProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({
      isPublished: true,
    })
      .select(
        'title slug tag year brief approach result imageUrl order isFeatured',
      )
      .sort({
        order: 1,
        createdAt: -1,
      })
      .lean()

    res.status(200).json({
      ok: true,
      total: projects.length,
      projects,
    })
  } catch (error) {
    next(error)
  }
}
