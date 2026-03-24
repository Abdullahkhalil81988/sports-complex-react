import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

export default function StaffDashboard() {
  const [data, setData]       = useState(null)
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(true)
  const { logout }            = useAuth()
  const navigate              = useNavigate()

  useEffect(() => { fetchData() }, [])

  async function fetchData() {
    try {
      const res = await api.get('/staff/dashboard')
      setData(res.data)
    } catch {
      setError('Failed to load dashboard')
    } finally {
      setLoading(false)
    }
  }

  async function toggleAssignment(id) {
    try {
      await api.patch(`/staff/assignments/${id}/toggle`)
      fetchData()
    } catch {
      setError('Failed to update assignment')
    }
  }

  function handleLogout() {
    logout()
    navigate('/staff/login')
  }

  if (loading) return <div style={styles.center}>Loading...</div>
  if (error)   return <div style={styles.center}>{error}</div>

  const { staff, assignments } = data

  return (
    <div style={styles.page}>

      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Staff Dashboard</h1>
          <p style={styles.subtitle}>Welcome, {staff.user.username}</p>
        </div>
        <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
      </div>

      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Upcoming Assignments</h2>

        {assignments.length === 0 ? (
          <div style={styles.emptyBox}>No upcoming assignments.</div>
        ) : (
          <div style={styles.assignmentList}>
            {assignments.map(a => (
              <div key={a.id} style={{ ...styles.assignmentCard, ...(a.isCompleted ? styles.completed : {}) }}>
                <div style={styles.assignmentInfo}>
                  <strong style={styles.facilityName}>
                    {a.facility.name.charAt(0).toUpperCase() + a.facility.name.slice(1)}
                  </strong>
                  <span style={styles.shift}>{a.shift} shift</span>
                  <span style={styles.date}>
                    {new Date(a.assignmentDate).toLocaleDateString()}
                  </span>
                </div>
                <button
                  style={{ ...styles.toggleBtn, ...(a.isCompleted ? styles.toggleDone : {}) }}
                  onClick={() => toggleAssignment(a.id)}
                >
                  {a.isCompleted ? '✓ Done' : 'Mark Done'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  )
}

const styles = {
  page:           { maxWidth: '760px', margin: '0 auto', padding: '2rem', background: '#0f172a', minHeight: '100vh' },
  center:         { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#0f172a', color: '#f1f5f9' },
  header:         { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' },
  title:          { color: '#f1f5f9', fontSize: '1.5rem', fontWeight: '600' },
  subtitle:       { color: '#94a3b8', marginTop: '0.25rem' },
  logoutBtn:      { padding: '0.5rem 1rem', background: '#1e293b', color: '#94a3b8', border: 'none', borderRadius: '6px', cursor: 'pointer' },
  section:        { marginBottom: '2rem' },
  sectionTitle:   { color: '#cbd5e1', fontSize: '1rem', fontWeight: '600', marginBottom: '1rem' },
  emptyBox:       { background: '#1e293b', borderRadius: '8px', padding: '1.25rem', color: '#64748b' },
  assignmentList: { display: 'flex', flexDirection: 'column', gap: '0.75rem' },
  assignmentCard: { background: '#1e293b', borderRadius: '8px', padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid #334155' },
  completed:      { opacity: 0.5 },
  assignmentInfo: { display: 'flex', gap: '1.5rem', alignItems: 'center' },
  facilityName:   { color: '#f1f5f9', textTransform: 'capitalize' },
  shift:          { color: '#7c3aed', fontSize: '0.85rem', background: '#2e1065', padding: '0.2rem 0.6rem', borderRadius: '999px' },
  date:           { color: '#64748b', fontSize: '0.85rem' },
  toggleBtn:      { padding: '0.4rem 1rem', background: '#334155', color: '#94a3b8', border: 'none', borderRadius: '6px', cursor: 'pointer' },
  toggleDone:     { background: '#14532d', color: '#86efac' },
}