
import jwt from 'jsonwebtoken'
import Admin from '../models/Admin.js'

export const protectAdmin = async (req, res, next) => {
  try {
    const token = req.cookies?.admin_token

    if (!token) {
      return res.status(401).json({
        error: 'Authentication required. Please log in.',
      })
    }

    const secret = process.env.JWT_SECRET

    if (!secret) {
      console.error('JWT_SECRET is not configured')

      return res.status(500).json({
        error: 'Authentication service is not configured.',
      })
    }

    const decoded = jwt.verify(token, secret, {
      algorithms: ['HS256'],
    })

    if (!decoded.adminId) {
      return res.status(401).json({
        error: 'Invalid authentication token.',
      })
    }

    const admin = await Admin.findById(decoded.adminId)

    if (!admin || !admin.isActive) {
      return res.status(401).json({
        error: 'Admin account is unavailable.',
      })
    }

    req.admin = admin

    next()
  } catch (error) {
    if (
      error.name === 'JsonWebTokenError' ||
      error.name === 'TokenExpiredError'
    ) {
      return res.status(401).json({
        error: 'Session expired or invalid. Please log in again.',
      })
    }

    console.error('Admin authentication error:', error.message)

    return res.status(500).json({
      error: 'Authentication failed.',
    })
  }
}

export const allowRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.admin || !roles.includes(req.admin.role)) {
      return res.status(403).json({
        error: 'You do not have permission to perform this action.',
      })
    }

    next()
  }
}
