import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'

export default function Booking() {
  const [facilities, setFacilities]     = useState([])
  const [form, setForm]                 = useState({ facilityId: '', timing: '', alleysBooked: 1 })
  const [availability, setAvailability] = useState(null)
  const [price, setPrice]               = useState(0)
  const [error, setError]               = useState('')
  const [success, setSuccess]           = useState('')
  const [loading, setLoading]           = useState(false)
  const navigate                        = useNavigate()

  useEffect(() => {
    api.get('/bookings/facilities')
      .then(res => setFacilities(res.data))
      .catch(() => setError('Failed to load facilities'))
  }, [])

  useEffect(() => {
    if (!form.facilityId) return
    const facility = facilities.find(f => f.id === parseInt(form.facilityId))
    if (facility) setPrice((facility.paymentRate?.bookingRate || 0) * form.alleysBooked)
  }, [form.facilityId, form.alleysBooked, facilities])

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
    setAvailability(null)
  }

  async function checkAvailability() {
    if (!form.facilityId || !form.timing) return setError('Select a facility and time first')
    setError('')
    try {
      const res = await api.post('/bookings/check-availability', {
        facilityId: form.facilityId,
        timing: form.timing
      })
      setAvailability(res.data)
    } catch {
      setError('Failed to check availability')
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      await api.post('/bookings', form)
      setSuccess('Booking confirmed!')
      setForm({ facilityId: '', timing: '', alleysBooked: 1 })
      setAvailability(null)
    } catch (err) {
      setError(err.response?.data?.error || 'Booking failed')
    } finally {
      setLoading(false)
    }
  }

  const selectedFacility = facilities.find(f => f.id === parseInt(form.facilityId))
  const isBowling = selectedFacility?.name === 'bowling'

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-md w-full max-w-lg p-8">

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-800">Book a Facility</h2>
          <button onClick={() => navigate('/dashboard')} className="text-sm text-gray-400 hover:text-gray-600">
            ← Back
          </button>
        </div>

        {error   && <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg mb-4">{error}</div>}
        {success && <div className="bg-green-50 text-green-600 text-sm px-4 py-3 rounded-lg mb-4">{success}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Facility</label>
            <select name="facilityId" value={form.facilityId} onChange={handleChange}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="">Select a facility</option>
              {facilities.map(f => (
                <option key={f.id} value={f.id}>
                  {f.name.charAt(0).toUpperCase() + f.name.slice(1)} — Rs.{f.paymentRate?.bookingRate}/session
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time</label>
            <input type="datetime-local" name="timing" value={form.timing} onChange={handleChange}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>

          {isBowling && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Number of Alleys</label>
              <select name="alleysBooked" value={form.alleysBooked} onChange={handleChange}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                <option value={1}>1 alley</option>
                <option value={2}>2 alleys</option>
                <option value={3}>3 alleys</option>
                <option value={4}>4 alleys</option>
              </select>
            </div>
          )}

          {form.facilityId && (
            <div className="flex justify-between items-center bg-indigo-50 rounded-lg px-4 py-3">
              <span className="text-sm text-gray-600">Estimated total</span>
              <strong className="text-indigo-700">Rs. {price}</strong>
            </div>
          )}

          <button type="button" onClick={checkAvailability}
            className="w-full border border-indigo-200 text-indigo-600 hover:bg-indigo-50 py-2.5 rounded-lg text-sm font-medium transition">
            Check Availability
          </button>

          {availability && (
            <div className={`text-sm px-4 py-3 rounded-lg ${availability.available > 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
              {availability.available > 0
                ? `✓ ${availability.available} slot(s) available`
                : '✗ No slots available at this time'}
            </div>
          )}

          <button disabled={loading || !availability || availability.available === 0}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 rounded-lg text-sm transition disabled:opacity-50">
            {loading ? 'Booking...' : 'Confirm Booking'}
          </button>

        </form>
      </div>
    </div>
  )
}