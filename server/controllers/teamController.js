
import Team from '../models/Team.js'

// GET all team members (Admin)
export const getAllTeamMembers = async (req, res, next) => {
  try {
    const members = await Team.find().sort({ order: 1, createdAt: -1 })

    res.status(200).json({
      ok: true,
      count: members.length,
      members,
    })
  } catch (error) {
    next(error)
  }
}

// GET active team members (Public website)
export const getPublicTeamMembers = async (req, res, next) => {
  try {
    const members = await Team.find({ isActive: true }).sort({
      order: 1,
      createdAt: -1,
    })

    res.status(200).json({
      ok: true,
      count: members.length,
      members,
    })
  } catch (error) {
    next(error)
  }
}

// CREATE team member
export const createTeamMember = async (req, res, next) => {
  try {
    const { name, role, image, bio, order, isActive } = req.body

    const member = await Team.create({
      name,
      role,
      image,
      bio,
      order,
      isActive,
    })

    res.status(201).json({
      ok: true,
      message: 'Team member created successfully.',
      member,
    })
  } catch (error) {
    next(error)
  }
}

// UPDATE team member
export const updateTeamMember = async (req, res, next) => {
  try {
    const member = await Team.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      },
    )

    if (!member) {
      return res.status(404).json({
        ok: false,
        message: 'Team member not found.',
      })
    }

    res.status(200).json({
      ok: true,
      message: 'Team member updated successfully.',
      member,
    })
  } catch (error) {
    next(error)
  }
}

// DELETE team member
export const deleteTeamMember = async (req, res, next) => {
  try {
    const member = await Team.findByIdAndDelete(req.params.id)

    if (!member) {
      return res.status(404).json({
        ok: false,
        message: 'Team member not found.',
      })
    }

    res.status(200).json({
      ok: true,
      message: 'Team member deleted successfully.',
    })
  } catch (error) {
    next(error)
  }
}
