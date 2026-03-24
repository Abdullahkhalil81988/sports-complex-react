const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { PrismaClient } = require('@prisma/client')
const requireAuth = require('../middleware/auth')

const router = express.Router()
const prisma = new PrismaClient()

// Staff login
router.post('/login', async (req, res) => {
  const { username, password } = req.body

  const user = await prisma.user.findUnique({ where: { username } })
  if (!user) return res.status(401).json({ error: 'Invalid credentials' })

  const match = await bcrypt.compare(password, user.password)
  if (!match) return res.status(401).json({ error: 'Invalid credentials' })

  const staff = await prisma.staff.findUnique({ where: { userId: user.id } })
  if (!staff) return res.status(403).json({ error: 'You are not registered as staff' })

  const token = jwt.sign(
    { userId: user.id, username: user.username, isStaff: true },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )

  res.json({ token, user: { id: user.id, username: user.username, type: user.type } })
})

// Staff dashboard
router.get('/dashboard', requireAuth, async (req, res) => {
  const userId = req.user.userId

  const staff = await prisma.staff.findUnique({
    where: { userId },
    include: { user: true }
  })

  if (!staff) return res.status(403).json({ error: 'Not a staff member' })

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const assignments = await prisma.staffAssignment.findMany({
    where: {
      staffId:        staff.id,
      assignmentDate: { gte: today }
    },
    include: { facility: true },
    orderBy: { assignmentDate: 'asc' }
  })

  res.json({ staff, assignments })
})

// Toggle assignment completion
router.patch('/assignments/:id/toggle', requireAuth, async (req, res) => {
  const assignmentId = parseInt(req.params.id)
  const userId = req.user.userId

  const staff = await prisma.staff.findUnique({ where: { userId } })
  if (!staff) return res.status(403).json({ error: 'Not a staff member' })

  const assignment = await prisma.staffAssignment.findUnique({
    where: { id: assignmentId }
  })

  if (!assignment) return res.status(404).json({ error: 'Assignment not found' })
  if (assignment.staffId !== staff.id) return res.status(403).json({ error: 'Not your assignment' })

  const updated = await prisma.staffAssignment.update({
    where: { id: assignmentId },
    data:  { isCompleted: !assignment.isCompleted },
    include: { facility: true }
  })

  res.json(updated)
})

module.exports = router