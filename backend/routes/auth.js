const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { PrismaClient } = require('@prisma/client')

const router = express.Router()
const prisma = new PrismaClient()
router.post('/register', async (req, res) => {
  const { username, email, password, type } = req.body

  // 1. Check all fields are provided
  if (!username || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' })
  }

  // 2. Check if username or email already exists
  const existing = await prisma.user.findFirst({
    where: {
      OR: [{ username }, { email }]
    }
  })

  if (existing) {
    return res.status(400).json({ error: 'Username or email already taken' })
  }

  // 3. Hash the password
  const hashedPassword = await bcrypt.hash(password, 10)

  // 4. Save the user to the database
  const user = await prisma.user.create({
    data: {
      username,
      email,
      password: hashedPassword,
      type: type || 'student'
    }
  })

  // 5. Create a JWT token
  const token = jwt.sign(
    { userId: user.id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )

  // 6. Send token back
  res.status(201).json({
    token,
    user: {
      id:       user.id,
      username: user.username,
      email:    user.email,
      type:     user.type
    }
  })
})

router.post('/login', async (req, res) => {
  const { username, password } = req.body

  // 1. Check all fields are provided
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' })
  }

  // 2. Find the user by username
  const user = await prisma.user.findUnique({
    where: { username }
  })

  if (!user) {
    return res.status(401).json({ error: 'Invalid username or password' })
  }

  // 3. Compare passwords
  const isPasswordValid = await bcrypt.compare(password, user.password)

  if (!isPasswordValid) {
    return res.status(401).json({ error: 'Invalid username or password' })
  }

  // 4. Create a JWT token
  const token = jwt.sign(
    { userId: user.id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )

  // 5. Send token back
  res.status(200).json({
    token,
    user: {
      id:       user.id,
      username: user.username,
      email:    user.email,
      type:     user.type
    }
  })
})

module.exports = router