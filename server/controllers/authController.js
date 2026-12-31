import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import Admin from '../models/Admin.js'

const createToken = (admin) => {
  return jwt.sign(
    {
      adminId: admin._id.toString(),
      role: admin.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: '1d',
    }
  )
}

const isProduction = process.env.NODE_ENV === 'production'

// The live frontend and API are on different sites, so the cookie
// needs SameSite=None (which requires Secure) in production.
const baseCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? 'none' : 'lax',
  path: '/',
}

const cookieOptions = {
  ...baseCookieOptions,
  maxAge: 24 * 60 * 60 * 1000,
}

export const login = async (req, res) => {
  try {
    const { email, password } = req.body ?? {}

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        error: 'Email and password are required.',
      })
    }

    const admin = await Admin.findOne({
      email: email.trim().toLowerCase(),
    }).select('+passwordHash')

    if (!admin || !admin.isActive) {
      return res.status(401).json({
        error: 'Invalid email or password.',
      })
    }

    const passwordMatches = await bcrypt.compare(
      password,
      admin.passwordHash
    )

    if (!passwordMatches) {
      return res.status(401).json({
        error: 'Invalid email or password.',
      })
    }

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not configured')
    }

    const token = createToken(admin)

    res.cookie('admin_token', token, cookieOptions)

    return res.status(200).json({
      ok: true,
      message: 'Login successful.',
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    })
  } catch (error) {
    console.error('Admin login error:', error.message)

    return res.status(500).json({
      error: 'Login failed. Please try again.',
    })
  }
}

export const logout = (req, res) => {
  res.clearCookie('admin_token', baseCookieOptions)

  return res.status(200).json({
    ok: true,
    message: 'Logged out successfully.',
  })
}

export const getSession = async (req, res) => {
  return res.status(200).json({
    ok: true,
    admin: {
      id: req.admin._id,
      name: req.admin.name,
      email: req.admin.email,
      role: req.admin.role,
    },
  })
}