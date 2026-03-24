import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function AuthPage() {
  const [isLogin, setIsLogin]           = useState(true)
  const [loginForm, setLoginForm]       = useState({ username: '', password: '' })
  const [registerForm, setRegisterForm] = useState({ username: '', email: '', password: '', confirmation: '', type: 'student' })
  const [error, setError]               = useState('')
  const [loading, setLoading]           = useState(false)
  const { login }                       = useAuth()
  const navigate                        = useNavigate()

  function switchPanel(toLogin) {
    setIsLogin(toLogin)
    setError('')
  }

  async function handleLogin(e) {
    e.preventDefault()
    if (!loginForm.username || !loginForm.password) return setError('All fields are required')
    setError(''); setLoading(true)
    try {
      const res = await api.post('/auth/login', loginForm)
      login(res.data.token, res.data.user)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong')
    } finally { setLoading(false) }
  }

  async function handleRegister(e) {
    e.preventDefault()
    if (!registerForm.username || !registerForm.email || !registerForm.password) return setError('All fields are required')
    if (registerForm.password.length < 6) return setError('Password must be at least 6 characters')
    if (registerForm.password !== registerForm.confirmation) return setError('Passwords do not match')
    setError(''); setLoading(true)
    try {
      const res = await api.post('/auth/register', registerForm)
      login(res.data.token, res.data.user)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong')
    } finally { setLoading(false) }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: '#080c10',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: "'Segoe UI', sans-serif",
    }}>
      <div style={{
        width: '800px',
        height: '550px',
        position: 'relative',
        borderRadius: '20px',
        overflow: 'hidden',
        border: '2px solid rgba(0,220,255,0.25)',
        boxShadow: '0 0 80px rgba(0,200,255,0.25), 0 0 160px rgba(0,180,255,0.12), inset 0 0 40px rgba(0,220,255,0.1)',
        background: '#0d1117',
      }}>

        {/* Login form — left side */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '50%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '3rem 3rem',
          zIndex: isLogin ? 3 : 1,
          opacity: isLogin ? 1 : 0,
          transform: isLogin ? 'translateX(0)' : 'translateX(-30px)',
          transition: 'opacity 0.5s ease 0.15s, transform 0.5s ease 0.15s',
          pointerEvents: isLogin ? 'all' : 'none',
        }}>
          <h2 style={{ color: '#fff', fontSize: '1.8rem', fontWeight: '700', marginBottom: '2rem', letterSpacing: '0.5px' }}>Login</h2>
          {isLogin && error && (
            <p style={{ color: '#f87171', fontSize: '0.8rem', marginBottom: '1rem', textAlign: 'center' }}>{error}</p>
          )}
          <form onSubmit={handleLogin} style={{ width: '100%' }}>
            <InputField icon="👤" placeholder="Username" value={loginForm.username}
              onChange={e => setLoginForm({ ...loginForm, username: e.target.value })} />
            <InputField icon="🔒" placeholder="Password" type="password" value={loginForm.password}
              onChange={e => setLoginForm({ ...loginForm, password: e.target.value })} />
            <TealButton disabled={loading}>{loading ? 'Signing in...' : 'Login'}</TealButton>
          </form>
          <p style={{ color: '#666', fontSize: '0.82rem', marginTop: '1.5rem' }}>
            Don't have an account?{' '}
            <span onClick={() => switchPanel(false)}
              style={{ color: '#00d4ff', cursor: 'pointer', fontWeight: '600' }}>Sign Up</span>
          </p>
        </div>

        {/* Register form — right side */}
        <div style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '50%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem 3rem',
          zIndex: isLogin ? 1 : 3,
          opacity: isLogin ? 0 : 1,
          transform: isLogin ? 'translateX(30px)' : 'translateX(0)',
          transition: 'opacity 0.5s ease 0.15s, transform 0.5s ease 0.15s',
          pointerEvents: isLogin ? 'none' : 'all',
        }}>
          <h2 style={{ color: '#fff', fontSize: '1.8rem', fontWeight: '700', marginBottom: '1.2rem', letterSpacing: '0.5px' }}>Register</h2>
          {!isLogin && error && (
            <p style={{ color: '#f87171', fontSize: '0.8rem', marginBottom: '0.75rem', textAlign: 'center' }}>{error}</p>
          )}
          <form onSubmit={handleRegister} style={{ width: '100%' }}>
            <InputField icon="👤" placeholder="Username" value={registerForm.username}
              onChange={e => setRegisterForm({ ...registerForm, username: e.target.value })} />
            <InputField icon="✉️" placeholder="Email" type="email" value={registerForm.email}
              onChange={e => setRegisterForm({ ...registerForm, email: e.target.value })} />
            <div style={{ marginBottom: '1rem' }}>
              <select
                value={registerForm.type}
                onChange={e => setRegisterForm({ ...registerForm, type: e.target.value })}
                style={{
                  width: '100%',
                  background: 'transparent',
                  border: 'none',
                  borderBottom: '1.5px solid rgba(0,220,255,0.4)',
                  color: '#aaa',
                  padding: '0.5rem 0',
                  fontSize: '0.9rem',
                  outline: 'none',
                }}
              >
                <option value="student"  style={{ background: '#0d1117' }}>Student</option>
                <option value="faculty"  style={{ background: '#0d1117' }}>Faculty</option>
                <option value="staff"    style={{ background: '#0d1117' }}>Staff</option>
                <option value="alumni"   style={{ background: '#0d1117' }}>Alumni</option>
                <option value="resident" style={{ background: '#0d1117' }}>Resident</option>
              </select>
            </div>
            <InputField icon="🔒" placeholder="Password" type="password" value={registerForm.password}
              onChange={e => setRegisterForm({ ...registerForm, password: e.target.value })} />
            <InputField icon="🔒" placeholder="Confirm Password" type="password" value={registerForm.confirmation}
              onChange={e => setRegisterForm({ ...registerForm, confirmation: e.target.value })} />
            <TealButton disabled={loading}>{loading ? 'Creating...' : 'Register'}</TealButton>
          </form>
          <p style={{ color: '#666', fontSize: '0.82rem', marginTop: '1rem' }}>
            Already have an account?{' '}
            <span onClick={() => switchPanel(true)}
              style={{ color: '#00d4ff', cursor: 'pointer', fontWeight: '600' }}>Sign In</span>
          </p>
        </div>

        {/* Sliding teal panel */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: isLogin ? '50%' : '-2%',
          width: '54%',
          height: '100%',
          background: 'linear-gradient(145deg, #062a33 0%, #0a5c6e 40%, #08b5cc 100%)',
          transition: 'left 0.7s cubic-bezier(0.87, 0, 0.13, 1)',
          zIndex: 2,
          clipPath: isLogin
            ? 'polygon(8% 0, 100% 0, 100% 100%, 0% 100%)'
            : 'polygon(0 0, 100% 0, 92% 100%, 0 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: isLogin
            ? '-8px 0 40px rgba(0,180,220,0.3)'
            : '8px 0 40px rgba(0,180,220,0.3)',
        }}>
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <h2 style={{
              color: '#fff',
              fontSize: '2.6rem',
              fontWeight: '900',
              letterSpacing: '3px',
              textTransform: 'uppercase',
              lineHeight: 1.2,
              textShadow: '0 0 30px rgba(0,255,255,0.35)',
              whiteSpace: 'pre-line',
            }}>
              {isLogin ? 'WELCOME\nBACK!' : 'WELCOME!'}
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', marginTop: '1rem', letterSpacing: '1px' }}>
              {isLogin ? 'Good to see you again' : 'Join us today'}
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}

function InputField({ icon, placeholder, type = 'text', value, onChange }) {
  return (
    <div style={{ position: 'relative', marginBottom: '1.2rem' }}>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        style={{
          width: '100%',
          background: 'transparent',
          border: 'none',
          borderBottom: '1.5px solid rgba(0,220,255,0.35)',
          color: '#fff',
          padding: '0.55rem 2rem 0.55rem 0',
          fontSize: '0.9rem',
          outline: 'none',
          boxSizing: 'border-box',
          transition: 'border-color 0.3s ease',
        }}
        onFocus={e => e.target.style.borderBottomColor = 'rgba(0,220,255,0.9)'}
        onBlur={e  => e.target.style.borderBottomColor = 'rgba(0,220,255,0.35)'}
      />
      <span style={{
        position: 'absolute',
        right: 0,
        top: '50%',
        transform: 'translateY(-50%)',
        fontSize: '0.85rem',
        opacity: 0.6,
      }}>
        {icon}
      </span>
    </div>
  )
}

function TealButton({ children, disabled }) {
  return (
    <button
      disabled={disabled}
      style={{
        width: '100%',
        padding: '0.7rem',
        marginTop: '0.75rem',
        background: 'linear-gradient(90deg, #0a7a8c, #00c8e0)',
        border: 'none',
        borderRadius: '999px',
        color: '#fff',
        fontWeight: '700',
        fontSize: '0.95rem',
        cursor: disabled ? 'not-allowed' : 'pointer',
        letterSpacing: '1.5px',
        boxShadow: '0 0 20px rgba(0,200,230,0.35)',
        opacity: disabled ? 0.6 : 1,
        transition: 'box-shadow 0.3s ease, opacity 0.3s ease',
      }}
      onMouseEnter={e => { if (!disabled) e.target.style.boxShadow = '0 0 35px rgba(0,200,230,0.6)' }}
      onMouseLeave={e => { if (!disabled) e.target.style.boxShadow = '0 0 20px rgba(0,200,230,0.35)' }}
    >
      {children}
    </button>
  )
}