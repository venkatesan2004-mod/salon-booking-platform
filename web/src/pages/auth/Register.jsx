import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const Register = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    password2: '',
    first_name: '',
    last_name: '',
    phone: '',
    role: 'CUSTOMER'
  })
  const [loading, setLoading] = useState(false)
  const [showSalonFields, setShowSalonFields] = useState(false)
  const { register } = useAuth()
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
      maxWidth: '500px',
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
      gap: '20px'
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
      backgroundColor: '#ffffff',
      width: '100%'
    },
    select: {
      padding: '10px 14px',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      fontSize: '15px',
      outline: 'none',
      transition: 'all 0.2s ease',
      backgroundColor: '#ffffff',
      width: '100%',
      cursor: 'pointer'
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
    roleCard: {
      padding: '16px',
      border: '2px solid #e5e7eb',
      borderRadius: '12px',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      textAlign: 'center'
    },
    roleCardSelected: {
      padding: '16px',
      border: '2px solid #d4af37',
      borderRadius: '12px',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      textAlign: 'center',
      backgroundColor: '#faf6f0'
    },
    roleIcon: {
      fontSize: '28px',
      marginBottom: '8px'
    },
    roleName: {
      fontWeight: 600,
      fontSize: '14px',
      color: '#1a1a2e'
    },
    roleDesc: {
      fontSize: '12px',
      color: '#888',
      marginTop: '4px'
    },
    rolesGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
      gap: '12px',
      marginTop: '8px'
    },
    salonFields: {
      padding: '16px',
      backgroundColor: '#f8f5f0',
      borderRadius: '12px',
      border: '1px solid #e8e0d8',
      marginTop: '8px'
    },
    salonFieldsTitle: {
      fontSize: '14px',
      fontWeight: 600,
      color: '#1a1a2e',
      marginBottom: '12px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    grid2: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '12px'
    }
  }

  const handleChange = (e) => {
    const value = e.target.value
    setFormData({ ...formData, [e.target.name]: value })
    
    // Show salon fields if role is SALON_OWNER or SALON_MANAGER
    if (e.target.name === 'role') {
      setShowSalonFields(value === 'SALON_OWNER' || value === 'SALON_MANAGER')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validate password match
    if (formData.password !== formData.password2) {
      alert('Passwords do not match!')
      return
    }

    // Prepare data for registration
    const registerData = {
      email: formData.email,
      password: formData.password,
      password2: formData.password2,
      first_name: formData.first_name,
      last_name: formData.last_name,
      phone: formData.phone || '',
      role: formData.role
    }

    setLoading(true)
    const result = await register(registerData)
    setLoading(false)
    
    if (result.success) {
      // Redirect based on role
      if (formData.role === 'SALON_OWNER' || formData.role === 'SALON_MANAGER') {
        navigate('/dashboard')
      } else {
        navigate('/')
      }
    }
  }

  const roles = [
    { 
      value: 'CUSTOMER', 
      label: 'Customer', 
      icon: '👤', 
      desc: 'Book appointments at salons' 
    },
    { 
      value: 'SALON_OWNER', 
      label: 'Salon Owner', 
      icon: '🏢', 
      desc: 'Manage your salon' 
    },
    { 
      value: 'SALON_MANAGER', 
      label: 'Salon Manager', 
      icon: '👔', 
      desc: 'Manage salon operations' 
    }
  ]

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h2 style={styles.title}>Create Account</h2>
          <p style={styles.subtitle}>Join GlamourHub today</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {/* Role Selection */}
          <div style={styles.formGroup}>
            <label style={styles.label}>I want to register as a</label>
            <div style={styles.rolesGrid}>
              {roles.map((role) => (
                <div
                  key={role.value}
                  style={formData.role === role.value ? styles.roleCardSelected : styles.roleCard}
                  onClick={() => {
                    setFormData({ ...formData, role: role.value })
                    setShowSalonFields(role.value === 'SALON_OWNER' || role.value === 'SALON_MANAGER')
                  }}
                  onMouseEnter={(e) => {
                    if (formData.role !== role.value) {
                      e.currentTarget.style.borderColor = '#d4af37'
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (formData.role !== role.value) {
                      e.currentTarget.style.borderColor = '#e5e7eb'
                    }
                  }}
                >
                  <div style={styles.roleIcon}>{role.icon}</div>
                  <div style={styles.roleName}>{role.label}</div>
                  <div style={styles.roleDesc}>{role.desc}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={styles.grid2}>
            <div style={styles.formGroup}>
              <label htmlFor="first_name" style={styles.label}>First Name</label>
              <input
                id="first_name"
                name="first_name"
                type="text"
                value={formData.first_name}
                onChange={handleChange}
                placeholder="John"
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
              <label htmlFor="last_name" style={styles.label}>Last Name</label>
              <input
                id="last_name"
                name="last_name"
                type="text"
                value={formData.last_name}
                onChange={handleChange}
                placeholder="Doe"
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
          </div>

          <div style={styles.formGroup}>
            <label htmlFor="email" style={styles.label}>Email Address</label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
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
            <label htmlFor="phone" style={styles.label}>Phone Number (Optional)</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+91 9876543210"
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
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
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

          <div style={styles.formGroup}>
            <label htmlFor="password2" style={styles.label}>Confirm Password</label>
            <input
              id="password2"
              name="password2"
              type="password"
              value={formData.password2}
              onChange={handleChange}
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

          {/* Additional fields for Salon Owners/Managers */}
          {showSalonFields && (
            <div style={styles.salonFields}>
              <div style={styles.salonFieldsTitle}>
                <span>🏢</span> Salon Information
              </div>
              <p style={{ fontSize: '13px', color: '#888', marginBottom: '12px' }}>
                After registration, you'll be able to set up your complete salon profile.
              </p>
              <div style={styles.formGroup}>
                <label style={styles.label}>Salon Name</label>
                <input
                  type="text"
                  placeholder="e.g., Glamour Beauty Salon"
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
                <p style={{ fontSize: '12px', color: '#888', marginTop: '4px' }}>
                  You can set up your complete salon profile after registration
                </p>
              </div>
            </div>
          )}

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
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p style={styles.footerText}>
          Already have an account?{' '}
          <Link to="/login" style={styles.link}>
            Sign In
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Register