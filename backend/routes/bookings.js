const express = require('express')
const { PrismaClient } = require('@prisma/client')
const requireAuth = require('../middleware/auth')

const router = express.Router()
const prisma = new PrismaClient()

// Get all facilities
router.get('/facilities', requireAuth, async (req, res) => {
  const facilities = await prisma.facility.findMany({
    where: {
      availabilityType: { in: ['booking_only', 'both'] }
    },
    include: { paymentRate: true }
  })
  res.json(facilities)
})

// Check availability
router.post('/check-availability', requireAuth, async (req, res) => {
  const { facilityId, timing } = req.body

  const facility = await prisma.facility.findUnique({
    where: { id: parseInt(facilityId) }
  })

  if (!facility) return res.status(404).json({ error: 'Facility not found' })

  const cooldown = facility.cooldownMinutes
  const timingDate = new Date(timing)
  const timeStart = new Date(timingDate.getTime() - cooldown * 60000)
  const timeEnd   = new Date(timingDate.getTime() + cooldown * 60000)

  const overlapping = await prisma.booking.findMany({
    where: {
      facilityId: parseInt(facilityId),
      timing: { gte: timeStart, lte: timeEnd },
      status: { in: ['confirmed', 'pending'] }
    }
  })

  const unitsBooked = overlapping.reduce((sum, b) => sum + b.alleysBooked, 0)
  const available = facility.capacity - unitsBooked

  res.json({ available, capacity: facility.capacity })
})

// Create a booking
router.post('/', requireAuth, async (req, res) => {
  const { facilityId, timing, alleysBooked } = req.body
  const userId = req.user.userId

  const facility = await prisma.facility.findUnique({
    where: { id: parseInt(facilityId) },
    include: { paymentRate: true }
  })

  if (!facility) return res.status(404).json({ error: 'Facility not found' })

  const rate = facility.paymentRate?.bookingRate || 0
  const totalAmount = rate * (alleysBooked || 1)

  const booking = await prisma.booking.create({
    data: {
      userId,
      facilityId: parseInt(facilityId),
      timing: new Date(timing),
      alleysBooked: alleysBooked || 1,
      totalAmount,
      status: 'pending'
    }
  })

  res.status(201).json(booking)
})

module.exports = router