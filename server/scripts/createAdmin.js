
import mongoose from 'mongoose'
import readline from 'node:readline/promises'
import { stdin as input, stdout as output } from 'node:process'
import bcrypt from 'bcryptjs'

import connectDB from '../config/db.js'
import Admin from '../models/Admin.js'

const rl = readline.createInterface({ input, output })

const askHiddenPassword = () => {
  return new Promise((resolve, reject) => {
    if (!input.isTTY || !input.setRawMode) {
      reject(new Error('Run this script in an interactive terminal.'))
      return
    }

    output.write('Admin password: ')

    let password = ''

    const cleanup = () => {
      input.setRawMode(false)
      input.pause()
      input.removeListener('data', onData)
    }

    const onData = (key) => {
      const value = key.toString()

      if (value === '\u0003') {
        cleanup()
        reject(new Error('Password entry cancelled.'))
        return
      }

      if (value === '\r' || value === '\n') {
        cleanup()
        output.write('\n')
        resolve(password)
        return
      }

      if (value === '\u007f' || value === '\b') {
        password = password.slice(0, -1)
        return
      }

      if (value >= ' ' && value !== '\u007f') {
        password += value
      }
    }

    input.setRawMode(true)
    input.resume()
    input.on('data', onData)
  })
}

const createAdmin = async () => {
  try {
    console.log('\n========== CREATE ADMIN ACCOUNT ==========\n')

    const name = (await rl.question('Admin name: ')).trim()
    const email = (await rl.question('Admin email: ')).trim().toLowerCase()
    const password = await askHiddenPassword()

    if (!name || !email || !password) {
      throw new Error('All fields are required.')
    }

    if (password.length < 12) {
      throw new Error('Password must contain at least 12 characters.')
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('Please enter a valid email address.')
    }

    await connectDB()

    const adminCount = await Admin.countDocuments()

    if (adminCount > 0) {
      throw new Error(
        'An admin account already exists. Setup cannot create another.'
      )
    }

    const passwordHash = await bcrypt.hash(password, 12)

    await Admin.create({
      name,
      email,
      passwordHash,
      role: 'admin',
      isActive: true,
    })

    console.log('\nAdmin account created successfully.')
    console.log(`Admin email: ${email}`)
  } catch (error) {
    console.error('\nAdmin setup failed:', error.message)
    process.exitCode = 1
  } finally {
    rl.close()
    await mongoose.disconnect().catch(() => {})
  }
}

createAdmin()
