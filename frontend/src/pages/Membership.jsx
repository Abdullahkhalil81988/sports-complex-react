import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'

export default function Membership() {
  const [facilities, setFacilities] = useState([])
  const [selected, setSelected]     = useState([])
  const [rateInfo, setRateInfo]     = useState(null)
  const [existing, setExisting]     = useState(null)
  const [error, setError]           = useState('')
  const [success, setSuccess]       = useState('')
  const [loading, setLoading]       = useState(false)
  const navigate                    = useNavigate()

  useEffect(() => {
    api.get('/memberships/facilities').then(res => setFacilities(res.data))
    api.get('/memberships/my').then(res => setExisting(res.data)).catch(() => {})
  }, [])

  useEffect(() => {
    if (selected.length === 0) { setRateInfo(null); return }
    api.post('/memberships/calculate-rate', { facilityIds: selected })
      .then(res => setRateInfo(res.data))
      .catch(() => setRateInfo(null))
  }, [selected])

  function toggleFacility(id) {
    setSelected(prev => prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id])
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (selected.length === 0) return setError('Select at least one facility')
    setError('')
    setLoading(true)
    try {
      await api.post('/memberships', { facilityIds: selected })
      setSuccess('Membership activated!')
      const res = await api.get('/memberships/my')
      setExisting(res.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create membership')
    } finally {
      setLoading(false)
    }
  }

  if (existing) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-md w-full max-w-md p-8">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Your Membership</h2>
          <span className="bg-green-100 text-green-700 text-xs px-3 py-1 rounded-full font-medium">Active</span>
          <div className="mt-4 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Facilities</span>
              <strong className="capitalize">{existing.facilities.map(f => f.facility.name).join(', ')}</strong>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Start date</span>
              <strong>{new Date(existing.startDate).toLocaleDateString()}</strong>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">End date</span>
              <strong>{new Date(existing.endDate).toLocaleDateString()}</strong>
            </div>
            <div className="flex justify-between text-sm border-t pt-3">
              <span className="text-gray-500">Amount paid</span>
              <strong className="text-indigo-600">Rs. {existing.fixedAmount}</strong>
            </div>
          </div>
          <button onClick={() => navigate('/dashboard')}
            className="mt-6 w-full text-sm text-gray-400 hover:text-gray-600 py-2">
            ← Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  const swimmingId = facilities.find(f => f.name === 'swimming')?.id
  const gymId      = facilities.find(f => f.name === 'gym')?.id
  const isMasterCard = selected.includes(swimmingId) && selected.includes(gymId)

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-md w-full max-w-md p-8">

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-800">Get a Membership</h2>
          <button onClick={() => navigate('/dashboard')} className="text-sm text-gray-400 hover:text-gray-600">← Back</button>
        </div>

        {error   && <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg mb-4">{error}</div>}
        {success && <div className="bg-green-50 text-green-600 text-sm px-4 py-3 rounded-lg mb-4">{success}</div>}

        <p className="text-sm text-gray-500 mb-4">Select facilities you want access to:</p>

        <div className="space-y-3 mb-4">
          {facilities.map(f => {
            const isSelected = selected.includes(f.id)
            return (
              <div key={f.id} onClick={() => toggleFacility(f.id)}
                className={`flex justify-between items-center p-4 rounded-xl border-2 cursor-pointer transition
                  ${isSelected ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-gray-300'}`}>
                <span className="font-medium capitalize text-gray-800">{f.name}</span>
                <span className="text-sm text-gray-500">Rs. {f.paymentRate?.membershipRate}/month</span>
              </div>
            )
          })}
        </div>

        {isMasterCard && (
          <div className="bg-yellow-50 text-yellow-800 text-sm px-4 py-3 rounded-lg mb-4 text-center font-medium">
            ★ Master Card rate applied — Swimming + Gym combo!
          </div>
        )}

        {rateInfo && (
          <div className="bg-gray-50 rounded-xl p-4 mb-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Monthly rate</span>
              <strong>Rs. {rateInfo.total}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Registration fee</span>
              <strong>Rs. {rateInfo.registrationFee}</strong>
            </div>
            <div className="flex justify-between border-t pt-2">
              <span className="text-gray-500">Total due</span>
              <strong className="text-indigo-600">Rs. {rateInfo.grandTotal}</strong>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <button disabled={loading || selected.length === 0}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 rounded-lg text-sm transition disabled:opacity-50">
            {loading ? 'Processing...' : 'Activate Membership'}
          </button>
        </form>

      </div>
    </div>
  )
}