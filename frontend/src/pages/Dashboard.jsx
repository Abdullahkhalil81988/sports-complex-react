import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

const FACILITY_IMAGES = {
  swimming: 'https://images.unsplash.com/photo-1519315901367-f34ff9154487?w=400&q=80',
  gym:      'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&q=80',
  bowling:  'https://images.unsplash.com/photo-1601925228008-8e5c44e6f7c1?w=400&q=80',
  pool:     'https://images.unsplash.com/photo-1615196534638-ca97ff81cf3c?w=400&q=80',
  tennis:   'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=400&q=80',
  default:  'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=400&q=80',
}

export default function Dashboard() {
  const [data, setData]       = useState(null)
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(true)
  const { logout }            = useAuth()
  const navigate              = useNavigate()

  useEffect(() => { fetchDashboard() }, [])

  async function fetchDashboard() {
    try {
      const res = await api.get('/dashboard')
      setData(res.data)
    } catch {
      setError('Failed to load dashboard')
    } finally {
      setLoading(false)
    }
  }

  async function cancelBooking(id) {
    try {
      await api.patch(`/dashboard/${id}/cancel`)
      fetchDashboard()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to cancel')
    }
  }

  function handleLogout() { logout(); navigate('/login') }

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#080c10', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: '48px', height: '48px', border: '3px solid rgba(0,220,255,0.2)', borderTop: '3px solid #00d4ff', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 1rem' }} />
        <p style={{ color: '#00d4ff', letterSpacing: '3px', fontSize: '0.8rem' }}>LOADING</p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )

  if (error) return (
    <div style={{ minHeight: '100vh', background: '#080c10', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: '#f87171' }}>{error}</p>
    </div>
  )

  const { user, bookings, membership } = data

  return (
    <div style={{ minHeight: '100vh', background: '#080c10', fontFamily: "'Segoe UI', sans-serif" }}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg) } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(20px) } to { opacity:1; transform:translateY(0) } }
        @keyframes glow { 0%,100% { box-shadow: 0 0 20px rgba(0,200,255,0.15) } 50% { box-shadow: 0 0 40px rgba(0,200,255,0.35) } }
        .facility-card:hover .facility-img { transform: scale(1.08); }
        .facility-card:hover { border-color: rgba(0,220,255,0.4) !important; transform: translateY(-4px); }
        .booking-row:hover { background: rgba(0,220,255,0.03) !important; }
        .nav-btn:hover { border-color: rgba(0,220,255,0.6) !important; color: #00d4ff !important; }
      `}</style>

      {/* Hero navbar */}
      <nav style={{
        background: 'linear-gradient(180deg, #0a0e14 0%, #0d1117 100%)',
        borderBottom: '1px solid rgba(0,220,255,0.1)',
        padding: '0 2.5rem',
        height: '64px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        backdropFilter: 'blur(10px)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '34px', height: '34px',
            background: 'linear-gradient(135deg, #0a7a8c, #00c8e0)',
            borderRadius: '8px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.1rem',
            boxShadow: '0 0 15px rgba(0,200,230,0.4)',
          }}>⚡</div>
          <h1 style={{
            color: '#fff',
            fontSize: '1.1rem',
            fontWeight: '800',
            letterSpacing: '1.5px',
            textTransform: 'uppercase',
          }}>Sports <span style={{ color: '#00d4ff' }}>Complex</span></h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ textAlign: 'right' }}>
            <p style={{ color: '#fff', fontSize: '0.85rem', fontWeight: '600', margin: 0 }}>{user.username}</p>
            <p style={{ color: '#00d4ff', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '1px', margin: 0 }}>{user.type}</p>
          </div>
          <div style={{
            width: '36px', height: '36px',
            background: 'linear-gradient(135deg, #0a7a8c, #00c8e0)',
            borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1rem',
            fontWeight: '700',
            color: '#fff',
          }}>{user.username[0].toUpperCase()}</div>
          <button className="nav-btn" onClick={handleLogout} style={{
            background: 'transparent',
            border: '1px solid rgba(0,220,255,0.2)',
            color: '#666',
            padding: '0.35rem 1.1rem',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '0.82rem',
            transition: 'all 0.25s',
          }}>Logout</button>
        </div>
      </nav>

      {/* Hero banner */}
      <div style={{
        position: 'relative',
        height: '220px',
        overflow: 'hidden',
        marginBottom: '0',
      }}>
        <img
          src="https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1400&q=80"
          alt="sports"
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 40%' }}
        />
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to right, rgba(8,12,16,0.95) 0%, rgba(8,12,16,0.6) 50%, rgba(8,12,16,0.3) 100%)',
        }} />
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column', justifyContent: 'center',
          padding: '0 3rem',
          animation: 'fadeUp 0.6s ease',
        }}>
          <p style={{ color: '#00d4ff', fontSize: '0.75rem', letterSpacing: '3px', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
            Welcome back
          </p>
          <h2 style={{ color: '#fff', fontSize: '2.2rem', fontWeight: '900', margin: '0 0 1.2rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
            {user.username}
          </h2>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <TealButton onClick={() => navigate('/booking')}>+ Book Facility</TealButton>
            <OutlineButton onClick={() => navigate('/membership')}>+ Membership</OutlineButton>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '2.5rem 2rem' }}>

        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '2.5rem' }}>
          {[
            { label: 'Total Bookings', value: bookings.length, icon: '📅', color: '#00d4ff' },
            { label: 'Active Membership', value: membership ? 'Yes' : 'No', icon: '🏅', color: membership ? '#00e676' : '#f87171' },
            { label: 'Pending Bookings', value: bookings.filter(b => b.status === 'pending').length, icon: '⏳', color: '#ffd600' },
          ].map(stat => (
            <div key={stat.label} style={{
              background: '#0d1117',
              border: '1px solid rgba(0,220,255,0.1)',
              borderRadius: '14px',
              padding: '1.25rem 1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              animation: 'fadeUp 0.5s ease',
            }}>
              <div style={{
                width: '46px', height: '46px',
                background: 'rgba(0,200,255,0.07)',
                borderRadius: '12px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.4rem',
              }}>{stat.icon}</div>
              <div>
                <p style={{ color: '#555', fontSize: '0.75rem', letterSpacing: '1px', textTransform: 'uppercase', margin: '0 0 0.25rem' }}>{stat.label}</p>
                <p style={{ color: stat.color, fontSize: '1.5rem', fontWeight: '800', margin: 0 }}>{stat.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Membership card */}
        <SectionTitle>Membership</SectionTitle>
        <div style={{ marginBottom: '2.5rem' }}>
          {membership ? (
            <div style={{
              background: '#0d1117',
              border: '1px solid rgba(0,220,255,0.15)',
              borderRadius: '16px',
              padding: '1.5rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              animation: 'glow 3s ease-in-out infinite',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <div style={{
                  width: '56px', height: '56px',
                  background: 'linear-gradient(135deg, #0a7a8c, #00c8e0)',
                  borderRadius: '14px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.8rem',
                }}>🏆</div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem' }}>
                    <span style={{
                      background: 'rgba(0,200,100,0.1)',
                      color: '#00e676',
                      border: '1px solid rgba(0,200,100,0.25)',
                      padding: '0.15rem 0.7rem',
                      borderRadius: '999px',
                      fontSize: '0.7rem',
                      letterSpacing: '1px',
                      fontWeight: '700',
                    }}>ACTIVE</span>
                    <span style={{ color: '#fff', fontWeight: '700', textTransform: 'capitalize' }}>
                      {membership.facilities.map(f => f.facility.name).join(' + ')}
                    </span>
                  </div>
                  <p style={{ color: '#555', fontSize: '0.8rem', margin: 0 }}>
                    {new Date(membership.startDate).toLocaleDateString()} → {new Date(membership.endDate).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ color: '#555', fontSize: '0.7rem', letterSpacing: '1px', margin: '0 0 0.25rem' }}>MONTHLY</p>
                <p style={{ color: '#00d4ff', fontSize: '1.6rem', fontWeight: '800', margin: 0 }}>Rs. {membership.fixedAmount}</p>
              </div>
            </div>
          ) : (
            <div style={{
              background: '#0d1117',
              border: '1px dashed rgba(0,220,255,0.15)',
              borderRadius: '16px',
              padding: '2rem',
              textAlign: 'center',
            }}>
              <p style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🏅</p>
              <p style={{ color: '#555', fontSize: '0.9rem', marginBottom: '1rem' }}>No active membership</p>
              <OutlineButton onClick={() => navigate('/membership')}>Get Membership →</OutlineButton>
            </div>
          )}
        </div>

        {/* Facilities quick access */}
        <SectionTitle>Facilities</SectionTitle>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem', marginBottom: '2.5rem' }}>
          {[
            { name: 'Swimming', key: 'swimming', icon: '🏊' },
            { name: 'Gym',      key: 'gym',      icon: '💪' },
            { name: 'Bowling',  key: 'bowling',  icon: '🎳' },
            { name: 'Pool',     key: 'pool',     icon: '🎱' },
            { name: 'Tennis',   key: 'tennis',   icon: '🏓' },
          ].map(f => (
            <div
              key={f.key}
              className="facility-card"
              onClick={() => navigate('/booking')}
              style={{
                background: '#0d1117',
                border: '1px solid rgba(0,220,255,0.1)',
                borderRadius: '14px',
                overflow: 'hidden',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
              }}
            >
              <div style={{ height: '100px', overflow: 'hidden' }}>
                <img
                  className="facility-img"
                  src={FACILITY_IMAGES[f.key]}
                  alt={f.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' }}
                />
              </div>
              <div style={{ padding: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1rem' }}>{f.icon}</span>
                <span style={{ color: '#ccc', fontSize: '0.82rem', fontWeight: '600' }}>{f.name}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Bookings */}
        <SectionTitle>Your Bookings</SectionTitle>
        {bookings.length === 0 ? (
          <div style={{
            background: '#0d1117',
            border: '1px dashed rgba(0,220,255,0.15)',
            borderRadius: '16px',
            padding: '2.5rem',
            textAlign: 'center',
          }}>
            <p style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>📅</p>
            <p style={{ color: '#555', marginBottom: '1rem' }}>No bookings yet</p>
            <OutlineButton onClick={() => navigate('/booking')}>Book a Facility →</OutlineButton>
          </div>
        ) : (
          <div style={{
            background: '#0d1117',
            border: '1px solid rgba(0,220,255,0.1)',
            borderRadius: '16px',
            overflow: 'hidden',
          }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(0,220,255,0.08)' }}>
                  {['Facility', 'Date & Time', 'Amount', 'Status', ''].map(h => (
                    <th key={h} style={{
                      padding: '1rem 1.25rem',
                      textAlign: 'left',
                      color: '#00d4ff',
                      fontWeight: '600',
                      fontSize: '0.7rem',
                      letterSpacing: '2px',
                      textTransform: 'uppercase',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bookings.map((b, i) => (
                  <tr key={b.id} className="booking-row" style={{
                    borderBottom: i < bookings.length - 1 ? '1px solid rgba(255,255,255,0.03)' : 'none',
                    transition: 'background 0.2s',
                  }}>
                    <td style={{ padding: '1rem 1.25rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{
                          width: '36px', height: '36px', borderRadius: '8px', overflow: 'hidden', flexShrink: 0,
                        }}>
                          <img
                            src={FACILITY_IMAGES[b.facility.name] || FACILITY_IMAGES.default}
                            alt={b.facility.name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        </div>
                        <span style={{ color: '#fff', textTransform: 'capitalize', fontWeight: '600' }}>{b.facility.name}</span>
                      </div>
                    </td>
                    <td style={{ padding: '1rem 1.25rem', color: '#666' }}>{new Date(b.timing).toLocaleString()}</td>
                    <td style={{ padding: '1rem 1.25rem', color: '#ccc', fontWeight: '600' }}>Rs. {b.totalAmount}</td>
                    <td style={{ padding: '1rem 1.25rem' }}>
                      <span style={{ ...statusStyle(b.status), padding: '0.25rem 0.75rem', borderRadius: '999px', fontSize: '0.72rem', fontWeight: '700', letterSpacing: '0.5px' }}>
                        {b.status.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 1.25rem' }}>
                      {b.status === 'pending' && (
                        <button onClick={() => cancelBooking(b.id)} style={{
                          background: 'rgba(255,80,80,0.08)',
                          border: '1px solid rgba(255,80,80,0.2)',
                          color: '#f87171',
                          padding: '0.3rem 0.9rem',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontSize: '0.78rem',
                          fontWeight: '600',
                          transition: 'all 0.2s',
                        }}
                          onMouseEnter={e => e.target.style.background = 'rgba(255,80,80,0.18)'}
                          onMouseLeave={e => e.target.style.background = 'rgba(255,80,80,0.08)'}
                        >Cancel</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

function SectionTitle({ children }) {
  return (
    <h2 style={{
      color: '#aaa',
      fontSize: '0.72rem',
      fontWeight: '700',
      letterSpacing: '2.5px',
      textTransform: 'uppercase',
      marginBottom: '1rem',
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
    }}>
      <span style={{ width: '3px', height: '14px', background: '#00d4ff', borderRadius: '2px', display: 'inline-block', boxShadow: '0 0 8px #00d4ff' }} />
      {children}
    </h2>
  )
}

function TealButton({ children, onClick }) {
  return (
    <button onClick={onClick} style={{
      background: 'linear-gradient(90deg, #0a7a8c, #00c8e0)',
      border: 'none',
      borderRadius: '999px',
      color: '#fff',
      padding: '0.65rem 1.8rem',
      fontWeight: '700',
      fontSize: '0.88rem',
      cursor: 'pointer',
      letterSpacing: '1px',
      boxShadow: '0 0 20px rgba(0,200,230,0.3)',
      transition: 'box-shadow 0.3s ease, transform 0.2s ease',
    }}
      onMouseEnter={e => { e.target.style.boxShadow = '0 0 35px rgba(0,200,230,0.6)'; e.target.style.transform = 'translateY(-1px)' }}
      onMouseLeave={e => { e.target.style.boxShadow = '0 0 20px rgba(0,200,230,0.3)'; e.target.style.transform = 'translateY(0)' }}
    >{children}</button>
  )
}

function OutlineButton({ children, onClick }) {
  return (
    <button onClick={onClick} style={{
      background: 'transparent',
      border: '1.5px solid rgba(0,220,255,0.3)',
      borderRadius: '999px',
      color: '#00d4ff',
      padding: '0.65rem 1.8rem',
      fontWeight: '600',
      fontSize: '0.88rem',
      cursor: 'pointer',
      letterSpacing: '1px',
      transition: 'all 0.3s ease',
    }}
      onMouseEnter={e => { e.target.style.background = 'rgba(0,220,255,0.08)'; e.target.style.borderColor = 'rgba(0,220,255,0.6)'; e.target.style.transform = 'translateY(-1px)' }}
      onMouseLeave={e => { e.target.style.background = 'transparent'; e.target.style.borderColor = 'rgba(0,220,255,0.3)'; e.target.style.transform = 'translateY(0)' }}
    >{children}</button>
  )
}

function statusStyle(status) {
  switch (status) {
    case 'confirmed': return { background: 'rgba(0,200,100,0.1)',   color: '#00e676', border: '1px solid rgba(0,200,100,0.25)'   }
    case 'pending':   return { background: 'rgba(255,200,0,0.1)',   color: '#ffd600', border: '1px solid rgba(255,200,0,0.25)'   }
    case 'cancelled': return { background: 'rgba(255,80,80,0.1)',   color: '#f87171', border: '1px solid rgba(255,80,80,0.25)'   }
    case 'completed': return { background: 'rgba(100,100,255,0.1)', color: '#818cf8', border: '1px solid rgba(100,100,255,0.25)' }
    default:          return { background: 'rgba(255,255,255,0.05)',  color: '#888',    border: '1px solid rgba(255,255,255,0.1)'  }
  }
}