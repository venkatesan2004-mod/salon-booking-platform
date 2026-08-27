import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
  // import {logo} from '../../assets/salon.png'

const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { login, isAuthenticated, user } = useAuth()
  const navigate = useNavigate()

  const styles = {
    container: {
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '48px 16px',
      background: 'linear-gradient(135deg, #faf6f0, #ffffff)'
    },
    card: {
      maxWidth: '400px',
      width: '100%',
      backgroundColor: '#ffffff',
      borderRadius: '16px',
      boxShadow: '0 20px 60px rgba(0,0,0,0.08)',
      padding: '32px'
    },
    header: {
      textAlign: 'center',
      marginBottom: '32px'
    },
    title: {
      fontSize: 'clamp(1.8rem, 3vw, 2.2rem)',
      fontWeight: 700,
      color: '#1a1a2e',
      marginBottom: '8px',
      fontFamily: "'Georgia', serif"
    },
    subtitle: {
      color: '#888',
      marginTop: '8px'
    },
    form: {
      display: 'flex',
      flexDirection: 'column',
      gap: '24px'
    },
    formGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: '6px'
    },
    label: {
      fontWeight: 500,
      color: '#1a1a2e',
      fontSize: '14px'
    },
    input: {
      padding: '10px 14px',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      fontSize: '15px',
      outline: 'none',
      transition: 'all 0.2s ease',
      backgroundColor: '#ffffff'
    },
    button: {
      padding: '12px',
      backgroundColor: '#1a1a2e',
      color: '#ffffff',
      border: 'none',
      borderRadius: '8px',
      fontSize: '16px',
      fontWeight: 500,
      cursor: 'pointer',
      transition: 'background 0.3s ease',
      width: '100%'
    },
    buttonDisabled: {
      padding: '12px',
      backgroundColor: '#888',
      color: '#ffffff',
      border: 'none',
      borderRadius: '8px',
      fontSize: '16px',
      fontWeight: 500,
      cursor: 'not-allowed',
      width: '100%'
    },
    footerText: {
      textAlign: 'center',
      marginTop: '24px',
      color: '#888'
    },
    link: {
      color: '#1a1a2e',
      fontWeight: 600,
      textDecoration: 'none'
    },
    demoAccounts: {
      marginTop: '20px',
      padding: '16px',
      backgroundColor: '#f8f5f0',
      borderRadius: '8px',
      border: '1px solid #e8e0d8'
    },
    demoTitle: {
      fontSize: '12px',
      textTransform: 'uppercase',
      color: '#888',
      letterSpacing: '0.5px',
      marginBottom: '8px',
      textAlign: 'center',
      fontWeight: 600
    },
    demoItem: {
      fontSize: '13px',
      color: '#555',
      padding: '4px 0',
      display: 'flex',
      justifyContent: 'space-between'
    },
    demoRole: {
      fontWeight: 600,
      color: '#1a1a2e'
    }
  }

  // Redirect based on role after login
  useEffect(() => {
    if (isAuthenticated && user) {
      redirectBasedOnRole(user)
    }
  }, [isAuthenticated, user])

  const redirectBasedOnRole = (user) => {
    switch (user?.role) {
      case 'ADMIN':
        navigate('/admin')
        break
      case 'SALON_OWNER':
      case 'SALON_MANAGER':
        navigate('/dashboard')
        break
      case 'CUSTOMER':
      default:
        navigate('/')
        break
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    const result = await login(email, password)
    setLoading(false)
    if (result.success && result.user) {
      redirectBasedOnRole(result.user)
    }
  }

  // Quick login helpers for demo
  const quickLogin = (email, password) => {
    setEmail(email)
    setPassword(password)
    // Auto submit after setting
    // setTimeout(() => {
    //   handleSubmit(new Event('submit'))
    // }, 100)
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}> 
        <div style={styles.header}>
          <h2 style={styles.title}>Salon With DD</h2>
          {/* <img src={logo} alt="logo" /> */}
          <p style={styles.subtitle}>Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formGroup}>
            <label htmlFor="email" style={styles.label}>Email Address</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              style={styles.input}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#1a1a2e'
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(26,26,46,0.08)'
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = '#e5e7eb'
                e.currentTarget.style.boxShadow = 'none'
              }}
            />
          </div>

          <div style={styles.formGroup}>
            <label htmlFor="password" style={styles.label}>Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              style={styles.input}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#1a1a2e'
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(26,26,46,0.08)'
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = '#e5e7eb'
                e.currentTarget.style.boxShadow = 'none'
              }}
            />
          </div>

          <button
            type="submit"
            style={loading ? styles.buttonDisabled : styles.button}
            disabled={loading}
            onMouseEnter={(e) => {
              if (!loading) {
                e.currentTarget.style.backgroundColor = '#2a2a4e'
              }
            }}
            onMouseLeave={(e) => {
              if (!loading) {
                e.currentTarget.style.backgroundColor = '#1a1a2e'
              }
            }}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {/* Demo Accounts Section */}
        <div style={styles.demoAccounts}>
          <p style={styles.demoTitle}>🔑 Demo Accounts</p>
          {/* <div style={styles.demoItem}>
            <span style={styles.demoRole}>👑 Admin</span>
            <button 
              onClick={() => quickLogin('admin@glamourhub.com', 'admin123')}
              style={{
                background: 'none',
                border: 'none',
                color: '#d4af37',
                cursor: 'pointer',
                fontSize: '13px',
                textDecoration: 'underline'
              }}
            >
              Click to login
            </button>
          </div>
          <div style={styles.demoItem}>
            <span style={styles.demoRole}>🏢 Salon Owner</span>
            <button 
              onClick={() => quickLogin('owner@salon.com', 'owner123')}
              style={{
                background: 'none',
                border: 'none',
                color: '#d4af37',
                cursor: 'pointer',
                fontSize: '13px',
                textDecoration: 'underline'
              }}
            >
              Click to login
            </button>
          </div> */}
          <div style={styles.demoItem}>
            <span style={styles.demoRole}>👤 Customer</span>
            <button 
              onClick={() => quickLogin('venkatesanktr253@gmail.com', 'Vampire@123')}
              style={{
                background: 'none',
                border: 'none',
                color: '#d4af37',
                cursor: 'pointer',
                fontSize: '13px',
                textDecoration: 'underline'
              }}
            >
              Click to login
            </button>
          </div>
        </div>

        <p style={styles.footerText}>
          Don't have an account?{' '}
          <Link to="/register" style={styles.link}>
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Login