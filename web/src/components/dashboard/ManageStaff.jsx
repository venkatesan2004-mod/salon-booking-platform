import React, { useState, useEffect } from 'react'
import { staffAPI } from '../../services/api'
import { toast } from 'react-toastify'

const ManageStaff = () => {
  const [staff, setStaff] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingStaff, setEditingStaff] = useState(null)
  const [formData, setFormData] = useState({
    display_name: '',
    bio: '',
    specialization: '',
    experience_years: '',
    status: 'ACTIVE'
  })

  const styles = {
    container: {
      padding: '0'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '24px',
      flexWrap: 'wrap',
      gap: '12px'
    },
    title: {
      fontSize: 'clamp(1.5rem, 2.5vw, 2rem)',
      fontWeight: 700,
      color: '#1a1a2e',
      fontFamily: "'Georgia', serif",
      margin: 0
    },
    addButton: {
      padding: '10px 24px',
      backgroundColor: '#1a1a2e',
      color: '#ffffff',
      border: 'none',
      borderRadius: '8px',
      fontSize: '15px',
      fontWeight: 500,
      cursor: 'pointer',
      transition: 'background 0.3s ease'
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
      gap: '16px'
    },
    emptyState: {
      gridColumn: '1 / -1',
      textAlign: 'center',
      padding: '48px 0',
      color: '#888'
    },
    card: {
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
      padding: '16px',
      transition: 'all 0.3s ease'
    },
    cardHeader: {
      display: 'flex',
      alignItems: 'center',
      gap: '16px'
    },
    avatar: {
      width: '64px',
      height: '64px',
      borderRadius: '50%',
      backgroundColor: 'rgba(26,26,46,0.1)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '28px',
      flexShrink: 0
    },
    avatarImage: {
      width: '64px',
      height: '64px',
      borderRadius: '50%',
      objectFit: 'cover'
    },
    cardInfo: {
      flex: 1
    },
    staffName: {
      fontWeight: 600,
      color: '#1a1a2e',
      margin: 0,
      fontSize: '16px'
    },
    staffSpecialization: {
      fontSize: '14px',
      color: '#888',
      margin: 0
    },
    staffMeta: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginTop: '4px',
      fontSize: '14px'
    },
    staffMetaText: {
      color: '#555'
    },
    staffMetaDivider: {
      color: '#ddd'
    },
    badge: (status) => {
      const colors = {
        'ACTIVE': { bg: '#d1fae5', text: '#065f46' },
        'ON_LEAVE': { bg: '#fef3c7', text: '#92400e' },
        'INACTIVE': { bg: '#fecaca', text: '#991b1b' }
      }
      const color = colors[status] || { bg: '#f3f4f6', text: '#4b5563' }
      return {
        display: 'inline-block',
        padding: '2px 10px',
        borderRadius: '9999px',
        fontSize: '12px',
        fontWeight: 600,
        backgroundColor: color.bg,
        color: color.text
      }
    },
    cardActions: {
      display: 'flex',
      gap: '8px',
      marginTop: '12px'
    },
    editButton: {
      flex: 1,
      padding: '6px 12px',
      backgroundColor: 'transparent',
      color: '#1a1a2e',
      border: '1px solid #e5e7eb',
      borderRadius: '6px',
      fontSize: '14px',
      fontWeight: 500,
      cursor: 'pointer',
      transition: 'all 0.2s ease'
    },
    removeButton: {
      flex: 1,
      padding: '6px 12px',
      backgroundColor: '#dc2626',
      color: '#ffffff',
      border: 'none',
      borderRadius: '6px',
      fontSize: '14px',
      fontWeight: 500,
      cursor: 'pointer',
      transition: 'background 0.3s ease'
    },
    modalOverlay: {
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 50,
      padding: '16px'
    },
    modal: {
      backgroundColor: '#ffffff',
      borderRadius: '16px',
      padding: '24px',
      maxWidth: '448px',
      width: '100%',
      maxHeight: '90vh',
      overflowY: 'auto'
    },
    modalTitle: {
      fontSize: '1.25rem',
      fontWeight: 700,
      color: '#1a1a2e',
      fontFamily: "'Georgia', serif",
      marginBottom: '16px'
    },
    form: {
      display: 'flex',
      flexDirection: 'column',
      gap: '16px'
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
      width: '100%',
      boxSizing: 'border-box'
    },
    textarea: {
      padding: '10px 14px',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      fontSize: '15px',
      outline: 'none',
      transition: 'all 0.2s ease',
      backgroundColor: '#ffffff',
      width: '100%',
      boxSizing: 'border-box',
      resize: 'vertical',
      minHeight: '80px'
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
      boxSizing: 'border-box'
    },
    modalButtons: {
      display: 'flex',
      gap: '12px',
      marginTop: '16px'
    },
    submitButton: {
      flex: 1,
      padding: '10px',
      backgroundColor: '#1a1a2e',
      color: '#ffffff',
      border: 'none',
      borderRadius: '8px',
      fontSize: '15px',
      fontWeight: 500,
      cursor: 'pointer',
      transition: 'background 0.3s ease'
    },
    cancelButton: {
      flex: 1,
      padding: '10px',
      backgroundColor: 'transparent',
      color: '#555',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      fontSize: '15px',
      fontWeight: 500,
      cursor: 'pointer',
      transition: 'all 0.2s ease'
    },
    loadingContainer: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '60vh'
    },
    spinner: {
      width: '40px',
      height: '40px',
      border: '4px solid #e5e7eb',
      borderTop: '4px solid #1a1a2e',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite'
    }
  }

  useEffect(() => {
    loadStaff()
  }, [])

  const loadStaff = async () => {
    try {
      setLoading(true)
      const response = await staffAPI.getStaff()
      setStaff(response.data.results || response.data || [])
    } catch (error) {
      console.error('Error loading staff:', error)
      toast.error('Failed to load staff')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const data = {
        ...formData,
        experience_years: parseInt(formData.experience_years) || 0
      }

      if (editingStaff) {
        await staffAPI.updateStaff(editingStaff.id, data)
        toast.success('Staff updated successfully')
      } else {
        await staffAPI.createStaff(data)
        toast.success('Staff added successfully')
      }
      
      setShowModal(false)
      setEditingStaff(null)
      setFormData({
        display_name: '',
        bio: '',
        specialization: '',
        experience_years: '',
        status: 'ACTIVE'
      })
      loadStaff()
    } catch (error) {
      toast.error('Failed to save staff')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to remove this staff member?')) return
    try {
      await staffAPI.deleteStaff(id)
      toast.success('Staff removed successfully')
      loadStaff()
    } catch (error) {
      toast.error('Failed to remove staff')
    }
  }

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
      </div>
    )
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>Manage Staff</h2>
        <button 
          style={styles.addButton}
          onClick={() => setShowModal(true)}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#2a2a4e'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#1a1a2e'}
        >
          + Add Staff
        </button>
      </div>

      <div style={styles.grid}>
        {staff.length === 0 ? (
          <div style={styles.emptyState}>
            No staff members added yet
          </div>
        ) : (
          staff.map((member) => (
            <div 
              key={member.id} 
              style={styles.card}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.1)'
                e.currentTarget.style.transform = 'translateY(-2px)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.08)'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              <div style={styles.cardHeader}>
                {member.profile_image ? (
                  <img 
                    src={member.profile_image} 
                    alt={member.display_name}
                    style={styles.avatarImage}
                  />
                ) : (
                  <div style={styles.avatar}>💆</div>
                )}
                <div style={styles.cardInfo}>
                  <h4 style={styles.staffName}>{member.display_name}</h4>
                  <p style={styles.staffSpecialization}>{member.specialization || 'General'}</p>
                  <div style={styles.staffMeta}>
                    <span style={styles.staffMetaText}>{member.experience_years} years</span>
                    <span style={styles.staffMetaDivider}>•</span>
                    <span style={styles.badge(member.status)}>
                      {member.status}
                    </span>
                  </div>
                </div>
              </div>
              <div style={styles.cardActions}>
                <button 
                  style={styles.editButton}
                  onClick={() => {
                    setEditingStaff(member)
                    setFormData({
                      display_name: member.display_name,
                      bio: member.bio || '',
                      specialization: member.specialization || '',
                      experience_years: member.experience_years || '',
                      status: member.status
                    })
                    setShowModal(true)
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#f9fafb'
                    e.currentTarget.style.borderColor = '#1a1a2e'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent'
                    e.currentTarget.style.borderColor = '#e5e7eb'
                  }}
                >
                  Edit
                </button>
                <button 
                  style={styles.removeButton}
                  onClick={() => handleDelete(member.id)}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#b91c1c'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#dc2626'}
                >
                  Remove
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <h3 style={styles.modalTitle}>
              {editingStaff ? 'Edit Staff' : 'Add Staff Member'}
            </h3>
            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Display Name</label>
                <input
                  type="text"
                  value={formData.display_name}
                  onChange={(e) => setFormData({...formData, display_name: e.target.value})}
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
                <label style={styles.label}>Bio</label>
                <textarea
                  value={formData.bio}
                  onChange={(e) => setFormData({...formData, bio: e.target.value})}
                  rows="3"
                  style={styles.textarea}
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
                <label style={styles.label}>Specialization</label>
                <input
                  type="text"
                  value={formData.specialization}
                  onChange={(e) => setFormData({...formData, specialization: e.target.value})}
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
                <label style={styles.label}>Experience (years)</label>
                <input
                  type="number"
                  value={formData.experience_years}
                  onChange={(e) => setFormData({...formData, experience_years: e.target.value})}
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
                <label style={styles.label}>Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value})}
                  style={styles.select}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = '#1a1a2e'
                    e.currentTarget.style.boxShadow = '0 0 0 3px rgba(26,26,46,0.08)'
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = '#e5e7eb'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                >
                  <option value="ACTIVE">Active</option>
                  <option value="ON_LEAVE">On Leave</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>
              <div style={styles.modalButtons}>
                <button 
                  type="submit" 
                  style={styles.submitButton}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#2a2a4e'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#1a1a2e'}
                >
                  {editingStaff ? 'Update' : 'Add'}
                </button>
                <button 
                  type="button" 
                  style={styles.cancelButton}
                  onClick={() => {
                    setShowModal(false)
                    setEditingStaff(null)
                    setFormData({
                      display_name: '',
                      bio: '',
                      specialization: '',
                      experience_years: '',
                      status: 'ACTIVE'
                    })
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#f9fafb'
                    e.currentTarget.style.borderColor = '#1a1a2e'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent'
                    e.currentTarget.style.borderColor = '#e5e7eb'
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  )
}

export default ManageStaff