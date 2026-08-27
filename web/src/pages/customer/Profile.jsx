import React, { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { toast } from 'react-toastify'

const Profile = () => {
  const { user, updateProfile, changePassword } = useAuth()
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('profile')
  
  const [profileData, setProfileData] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    phone: user?.phone || '',
  })

  const [passwordData, setPasswordData] = useState({
    old_password: '',
    new_password: '',
    new_password2: ''
  })

  const styles = {
    section: {
      padding: '60px 20px',
      backgroundColor: '#f9fafb',
      minHeight: '80vh'
    },
    container: {
      maxWidth: '1200px',
      margin: '0 auto'
    },
    wrapper: {
      maxWidth: '768px',
      margin: '0 auto'
    },
    title: {
      fontSize: 'clamp(1.8rem, 3vw, 2.5rem)',
      fontWeight: 700,
      color: '#1a1a2e',
      marginBottom: '32px',
      fontFamily: "'Georgia', serif"
    },
    tabsContainer: {
      display: 'flex',
      gap: '16px',
      borderBottom: '1px solid #e5e7eb',
      marginBottom: '24px'
    },
    tabButton: (isActive) => ({
      padding: '8px 16px',
      fontWeight: 500,
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      fontSize: '16px',
      color: isActive ? '#1a1a2e' : '#888',
      borderBottom: isActive ? '2px solid #1a1a2e' : '2px solid transparent',
      transition: 'all 0.2s ease'
    }),
    formCard: {
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
      padding: '24px'
    },
    formGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '16px'
    },
    formGroup: {
      marginBottom: '16px'
    },
    formGroupFull: {
      marginBottom: '16px',
      gridColumn: '1 / -1'
    },
    label: {
      display: 'block',
      fontWeight: 500,
      color: '#1a1a2e',
      marginBottom: '6px',
      fontSize: '14px'
    },
    input: {
      width: '100%',
      padding: '10px 14px',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      fontSize: '15px',
      outline: 'none',
      transition: 'all 0.2s ease',
      backgroundColor: '#ffffff'
    },
    inputDisabled: {
      width: '100%',
      padding: '10px 14px',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      fontSize: '15px',
      backgroundColor: '#f3f4f6',
      color: '#888',
      cursor: 'not-allowed'
    },
    submitButton: {
      padding: '10px 32px',
      backgroundColor: '#1a1a2e',
      color: '#ffffff',
      border: 'none',
      borderRadius: '8px',
      fontSize: '16px',
      fontWeight: 500,
      cursor: 'pointer',
      transition: 'background 0.3s ease',
      marginTop: '8px'
    },
    submitButtonDisabled: {
      padding: '10px 32px',
      backgroundColor: '#888',
      color: '#ffffff',
      border: 'none',
      borderRadius: '8px',
      fontSize: '16px',
      fontWeight: 500,
      cursor: 'not-allowed',
      marginTop: '8px'
    }
  }

  const handleProfileUpdate = async (e) => {
    e.preventDefault()
    setLoading(true)
    const result = await updateProfile(profileData)
    setLoading(false)
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (passwordData.new_password !== passwordData.new_password2) {
      toast.error('Passwords do not match')
      return
    }
    setLoading(true)
    const result = await changePassword({
      old_password: passwordData.old_password,
      new_password: passwordData.new_password,
      new_password2: passwordData.new_password2
    })
    setLoading(false)
    if (result.success) {
      setPasswordData({
        old_password: '',
        new_password: '',
        new_password2: ''
      })
    }
  }

  return (
    <div style={styles.section}>
      <div style={styles.container}>
        <div style={styles.wrapper}>
          <h2 style={styles.title}>My Profile</h2>

          <div style={styles.tabsContainer}>
            <button
              onClick={() => setActiveTab('profile')}
              style={styles.tabButton(activeTab === 'profile')}
              onMouseEnter={(e) => {
                if (activeTab !== 'profile') {
                  e.currentTarget.style.color = '#1a1a2e'
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== 'profile') {
                  e.currentTarget.style.color = '#888'
                }
              }}
            >
              Profile Settings
            </button>
            <button
              onClick={() => setActiveTab('password')}
              style={styles.tabButton(activeTab === 'password')}
              onMouseEnter={(e) => {
                if (activeTab !== 'password') {
                  e.currentTarget.style.color = '#1a1a2e'
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== 'password') {
                  e.currentTarget.style.color = '#888'
                }
              }}
            >
              Change Password
            </button>
          </div>

          {activeTab === 'profile' && (
            <form onSubmit={handleProfileUpdate} style={styles.formCard}>
              <div style={styles.formGrid}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>First Name</label>
                  <input
                    type="text"
                    value={profileData.first_name}
                    onChange={(e) => setProfileData({...profileData, first_name: e.target.value})}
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
                  <label style={styles.label}>Last Name</label>
                  <input
                    type="text"
                    value={profileData.last_name}
                    onChange={(e) => setProfileData({...profileData, last_name: e.target.value})}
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
                <label style={styles.label}>Email</label>
                <input 
                  type="email" 
                  value={user?.email} 
                  disabled 
                  style={styles.inputDisabled} 
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Phone Number</label>
                <input
                  type="tel"
                  value={profileData.phone}
                  onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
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
                style={loading ? styles.submitButtonDisabled : styles.submitButton}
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
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          )}

          {activeTab === 'password' && (
            <form onSubmit={handlePasswordChange} style={styles.formCard}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Current Password</label>
                <input
                  type="password"
                  value={passwordData.old_password}
                  onChange={(e) => setPasswordData({...passwordData, old_password: e.target.value})}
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
                <label style={styles.label}>New Password</label>
                <input
                  type="password"
                  value={passwordData.new_password}
                  onChange={(e) => setPasswordData({...passwordData, new_password: e.target.value})}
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
                <label style={styles.label}>Confirm New Password</label>
                <input
                  type="password"
                  value={passwordData.new_password2}
                  onChange={(e) => setPasswordData({...passwordData, new_password2: e.target.value})}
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
                style={loading ? styles.submitButtonDisabled : styles.submitButton}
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
                {loading ? 'Changing...' : 'Change Password'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

export default Profile