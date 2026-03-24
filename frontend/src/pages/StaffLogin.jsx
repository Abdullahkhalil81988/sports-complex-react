import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function StaffLogin() {
  const [form, setForm]       = useState({ username: '', password: '' })
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)
  const { login }             = useAuth()
  const navigate              = useNavigate()

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await api.post('/staff/login', form)
      login(res.data.token, { ...res.data.user, isStaff: true })
      navigate('/staff/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.badge}>Staff Portal</div>
        <h2 style={styles.title}>Staff Sign In</h2>

        {error && <p style={styles.error}>{error}</p>}

        <form onSubmit={handleSubmit}>
          <input
            style={styles.input}
            name="username"
            placeholder="Username"
            value={form.username}
            onChange={handleChange}
          />
          <input
            style={styles.input}
            name="password"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
          />
          <button style={styles.button} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  )
}

const styles = {
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#0f172a' },
  card:      { background: '#1e293b', padding: '2rem', borderRadius: '8px', width: '100%', maxWidth: '400px' },
  badge:     { display: 'inline-block', background: '#7c3aed', color: '#fff', padding: '0.25rem 0.75rem', borderRadius: '999px', fontSize: '0.8rem', marginBottom: '1rem' },
  title:     { marginBottom: '1.5rem', color: '#f1f5f9' },
  input:     { display: 'block', width: '100%', padding: '0.75rem', marginBottom: '1rem', border: '1px solid #334155', borderRadius: '6px', fontSize: '1rem', background: '#0f172a', color: '#f1f5f9' },
  button:    { width: '100%', padding: '0.75rem', background: '#7c3aed', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '1rem', cursor: 'pointer' },
  error:     { background: '#450a0a', color: '#fca5a5', padding: '0.75rem', borderRadius: '6px', marginBottom: '1rem' },
}