const express = require('express')
const { PrismaClient } = require('@prisma/client')
const requireAuth = require('../middleware/auth')

const router = express.Router()
const prisma = new PrismaClient()

// Get membership facilities (swimming + gym only)
router.get('/facilities', requireAuth, async (req, res) => {
  const facilities = await prisma.facility.findMany({
    where: {
      availabilityType: { in: ['membership_only', 'both'] }
    },
    include: { paymentRate: true }
  })
  res.json(facilities)
})

// Get combined rate based on selected facilities + user type
router.post('/calculate-rate', requireAuth, async (req, res) => {
  const { facilityIds } = req.body
  const userId = req.user.userId

  const user = await prisma.user.findUnique({ where: { id: userId } })
  const userTypeRate = await prisma.userTypeRate.findUnique({
    where: { userType: user.type }
  })

  if (!userTypeRate) {
    return res.status(400).json({ error: 'No rates found for your user type' })
  }

  const facilities = await prisma.facility.findMany({
    where: { id: { in: facilityIds.map(Number) } }
  })

  const names = facilities.map(f => f.name)
  let total = 0

  if (names.includes('swimming') && names.includes('gym')) {
    total = userTypeRate.masterCardRate
  } else {
    if (names.includes('swimming')) total += userTypeRate.swimmingRate
    if (names.includes('gym'))      total += userTypeRate.gymRate
  }

  const registrationFee = userTypeRate.registrationFee

  res.json({ total, registrationFee, grandTotal: total + registrationFee })
})

// Create membership
router.post('/', requireAuth, async (req, res) => {
  const { facilityIds } = req.body
  const userId = req.user.userId

  const user = await prisma.user.findUnique({ where: { id: userId } })
  const userTypeRate = await prisma.userTypeRate.findUnique({
    where: { userType: user.type }
  })

  const facilities = await prisma.facility.findMany({
    where: { id: { in: facilityIds.map(Number) } }
  })

  const names = facilities.map(f => f.name)
  let total = 0

  if (names.includes('swimming') && names.includes('gym')) {
    total = userTypeRate.masterCardRate
  } else {
    if (names.includes('swimming')) total += userTypeRate.swimmingRate
    if (names.includes('gym'))      total += userTypeRate.gymRate
  }

  const grandTotal = total + userTypeRate.registrationFee

  const startDate = new Date()
  const endDate   = new Date()
  endDate.setMonth(endDate.getMonth() + 1)

  const membership = await prisma.membership.create({
    data: {
      userId,
      startDate,
      endDate,
      status:      'active',
      fixedAmount: grandTotal,
      facilities: {
        create: facilityIds.map(id => ({ facilityId: Number(id) }))
      }
    },
    include: { facilities: { include: { facility: true } } }
  })

  res.status(201).json(membership)
})

// Get current user's active membership
router.get('/my', requireAuth, async (req, res) => {
  const userId = req.user.userId

  const membership = await prisma.membership.findFirst({
    where: { userId, status: 'active' },
    include: { facilities: { include: { facility: true } } }
  })

  res.json(membership || null)
})

module.exports = router