const express = require('express')
const cors = require('cors')
require('dotenv').config()

const authRoutes = require('./routes/auth')
const bookingRoutes = require('./routes/bookings')
const membershipRoutes = require('./routes/memberships')
const dashboardRoutes = require('./routes/dashboard')
const staffRoutes = require('./routes/staff')

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:5174'] }))
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/bookings', bookingRoutes)
app.use('/api/memberships', membershipRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/staff', staffRoutes)

app.get('/', (req, res) => {
  res.json({ message: 'Sports Complex API is running!' })
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})