const express = require('express')
const { PrismaClient } = require('@prisma/client')
const requireAuth = require('../middleware/auth')

const router = express.Router()
const prisma = new PrismaClient()

// Get dashboard data (bookings + memberships)
router.get('/', requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId

    const user = await prisma.user.findUnique({
      where: { id: userId }
    })

    const bookings = await prisma.booking.findMany({
      where: { userId },
      include: { facility: true },
      orderBy: { createdAt: 'desc' }
    })

    const membership = await prisma.membership.findFirst({
      where: { userId, status: 'active' },
      include: { facilities: { include: { facility: true } } }
    })

    res.json({
      user,
      bookings,
      membership: membership || null
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Cancel a booking
router.patch('/:id/cancel', requireAuth, async (req, res) => {
  try {
    const bookingId = parseInt(req.params.id)
    const userId = req.user.userId

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId }
    })

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' })
    }

    if (booking.userId !== userId) {
      return res.status(403).json({ error: 'Unauthorized' })
    }

    const updatedBooking = await prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'cancelled' }
    })

    res.json(updatedBooking)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Cancel a membership
router.patch('/membership/:id/cancel', requireAuth, async (req, res) => {
  try {
    const membershipId = parseInt(req.params.id)
    const userId = req.user.userId

    const membership = await prisma.membership.findUnique({
      where: { id: membershipId }
    })

    if (!membership) {
      return res.status(404).json({ error: 'Membership not found' })
    }

    if (membership.userId !== userId) {
      return res.status(403).json({ error: 'Unauthorized' })
    }

    const updatedMembership = await prisma.membership.update({
      where: { id: membershipId },
      data: { status: 'cancelled' }
    })

    res.json(updatedMembership)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
