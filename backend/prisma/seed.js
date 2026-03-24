const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  // Create facilities
  const facilities = [
    { name: 'swimming', availabilityType: 'both',            capacity: 1,  cooldownMinutes: 60 },
    { name: 'gym',      availabilityType: 'both',            capacity: 1,  cooldownMinutes: 60 },
    { name: 'bowling',  availabilityType: 'booking_only',    capacity: 4,  cooldownMinutes: 60 },
    { name: 'pool',     availabilityType: 'booking_only',    capacity: 3,  cooldownMinutes: 60 },
    { name: 'tennis',   availabilityType: 'booking_only',    capacity: 2,  cooldownMinutes: 30 },
  ]

  for (const f of facilities) {
    await prisma.facility.upsert({
      where:  { name: f.name },
      update: {},
      create: f,
    })
  }

  // Create payment rates
  const rates = [
    { facilityName: 'swimming', membershipRate: 1000 },
    { facilityName: 'gym',      membershipRate: 1000 },
    { facilityName: 'bowling',  bookingRate: 500  },
    { facilityName: 'pool',     bookingRate: 300  },
    { facilityName: 'tennis',   bookingRate: 200  },
  ]

  for (const r of rates) {
    const facility = await prisma.facility.findUnique({ where: { name: r.facilityName } })
    await prisma.paymentRate.upsert({
      where:  { facilityId: facility.id },
      update: {},
      create: {
        facilityId:    facility.id,
        bookingRate:   r.bookingRate   || null,
        membershipRate: r.membershipRate || null,
      },
    })
  }

  // Create user type rates
  const userTypes = ['student', 'faculty', 'staff', 'alumni', 'resident']
  for (const userType of userTypes) {
    await prisma.userTypeRate.upsert({
      where:  { userType },
      update: {},
      create: { userType, swimmingRate: 1000, gymRate: 1000, masterCardRate: 1500 },
    })
  }
// Create a staff user
  const bcrypt = require('bcryptjs')
  const hashedPassword = await bcrypt.hash('staff123', 10)

  const staffUser = await prisma.user.upsert({
    where:  { username: 'staffuser' },
    update: {},
    create: {
      username: 'staffuser',
      email:    'staff@complex.com',
      password: hashedPassword,
      type:     'staff'
    }
  })

  await prisma.staff.upsert({
    where:  { userId: staffUser.id },
    update: {},
    create: { userId: staffUser.id }
  })

  // Create a sample assignment
  const gym = await prisma.facility.findUnique({ where: { name: 'gym' } })
  const staffRecord = await prisma.staff.findUnique({ where: { userId: staffUser.id } })

  await prisma.staffAssignment.create({
    data: {
      staffId:        staffRecord.id,
      facilityId:     gym.id,
      assignmentDate: new Date(),
      shift:          'morning'
    }
  })
  console.log('Database seeded!')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())