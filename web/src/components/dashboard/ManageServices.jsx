import React, { useState, useEffect } from 'react'
import { serviceAPI } from '../../services/api'
import { toast } from 'react-toastify'

const ManageServices = () => {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingService, setEditingService] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    duration_minutes: '',
    is_discounted: false,
    discount_price: ''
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
    tableContainer: {
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
      overflow: 'hidden',
      overflowX: 'auto'
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      minWidth: '600px'
    },
    tableHead: {
      backgroundColor: '#f9fafb'
    },
    th: {
      textAlign: 'left',
      padding: '16px',
      fontWeight: 600,
      color: '#555',
      fontSize: '14px'
    },
    td: {
      padding: '16px',
      borderTop: '1px solid #f0f0f0'
    },
    tdRight: {
      padding: '16px',
      borderTop: '1px solid #f0f0f0',
      textAlign: 'right'
    },
    serviceName: {
      fontWeight: 500,
      color: '#1a1a2e',
      margin: 0
    },
    serviceDesc: {
      fontSize: '14px',
      color: '#888',
      margin: 0
    },
    priceOriginal: {
      textDecoration: 'line-through',
      color: '#888',
      marginRight: '8px'
    },
    priceFinal: {
      fontWeight: 700,
      color: '#1a1a2e'
    },
    badge: (status) => {
      const colors = {
        'ACTIVE': { bg: '#d1fae5', text: '#065f46' },
        'INACTIVE': { bg: '#fecaca', text: '#991b1b' }
      }
      const color = colors[status] || { bg: '#f3f4f6', text: '#4b5563' }
      return {
        display: 'inline-block',
        padding: '4px 12px',
        borderRadius: '9999px',
        fontSize: '12px',
        fontWeight: 600,
        backgroundColor: color.bg,
        color: color.text
      }
    },
    actionButton: {
      background: 'none',
      border: 'none',
      color: '#1a1a2e',
      cursor: 'pointer',
      fontSize: '14px',
      padding: '4px 8px',
      transition: 'color 0.2s ease',
      marginRight: '8px'
    },
    deleteButton: {
      background: 'none',
      border: 'none',
      color: '#dc2626',
      cursor: 'pointer',
      fontSize: '14px',
      padding: '4px 8px',
      transition: 'color 0.2s ease'
    },
    emptyState: {
      textAlign: 'center',
      padding: '32px',
      color: '#888'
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
    formGroupFull: {
      display: 'flex',
      flexDirection: 'column',
      gap: '6px',
      gridColumn: '1 / -1'
    },
    formRow: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '16px'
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
    checkboxLabel: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontWeight: 500,
      color: '#1a1a2e',
      fontSize: '14px',
      cursor: 'pointer'
    },
    checkbox: {
      width: '18px',
      height: '18px',
      cursor: 'pointer'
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
    loadServices()
  }, [])

  const loadServices = async () => {
    try {
      setLoading(true)
      const response = await serviceAPI.getServices()
      setServices(response.data.results || response.data || [])
    } catch (error) {
      console.error('Error loading services:', error)
      toast.error('Failed to load services')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const data = {
        ...formData,
        price: parseFloat(formData.price),
        duration_minutes: parseInt(formData.duration_minutes),
        discount_price: formData.discount_price ? parseFloat(formData.discount_price) : null
      }

      if (editingService) {
        await serviceAPI.updateService(editingService.slug, data)
        toast.success('Service updated successfully')
      } else {
        await serviceAPI.createService(data)
        toast.success('Service created successfully')
      }
      
      setShowModal(false)
      setEditingService(null)
      setFormData({
        name: '',
        description: '',
        price: '',
        duration_minutes: '',
        is_discounted: false,
        discount_price: ''
      })
      loadServices()
    } catch (error) {
      toast.error('Failed to save service')
    }
  }

  const handleDelete = async (slug) => {
    if (!window.confirm('Are you sure you want to delete this service?')) return
    try {
      await serviceAPI.deleteService(slug)
      toast.success('Service deleted successfully')
      loadServices()
    } catch (error) {
      toast.error('Failed to delete service')
    }
  }

  const openEditModal = (service) => {
    setEditingService(service)
    setFormData({
      name: service.name,
      description: service.description || '',
      price: service.price,
      duration_minutes: service.duration_minutes,
      is_discounted: service.is_discounted,
      discount_price: service.discount_price || ''
    })
    setShowModal(true)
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
        <h2 style={styles.title}>Manage Services</h2>
        <button 
          style={styles.addButton}
          onClick={() => setShowModal(true)}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#2a2a4e'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#1a1a2e'}
        >
          + Add Service
        </button>
      </div>

      <div style={styles.tableContainer}>
        <table style={styles.table}>
          <thead style={styles.tableHead}>
            <tr>
              <th style={styles.th}>Name</th>
              <th style={styles.th}>Duration</th>
              <th style={styles.th}>Price</th>
              <th style={styles.th}>Status</th>
              <th style={{...styles.th, textAlign: 'right'}}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {services.length === 0 ? (
              <tr>
                <td colSpan="5" style={styles.emptyState}>
                  No services added yet
                </td>
              </tr>
            ) : (
              services.map((service) => (
                <tr key={service.id} style={{ borderTop: '1px solid #f0f0f0' }}>
                  <td style={styles.td}>
                    <div>
                      <p style={styles.serviceName}>{service.name}</p>
                      <p style={styles.serviceDesc}>{service.description?.slice(0, 50)}</p>
                    </div>
                  </td>
                  <td style={styles.td}>{service.duration_minutes} min</td>
                  <td style={styles.td}>
                    {service.is_discounted ? (
                      <>
                        <span style={styles.priceOriginal}>₹{service.price}</span>
                        <span style={styles.priceFinal}>₹{service.final_price}</span>
                      </>
                    ) : (
                      <span style={styles.priceFinal}>₹{service.price}</span>
                    )}
                  </td>
                  <td style={styles.td}>
                    <span style={styles.badge(service.status)}>
                      {service.status}
                    </span>
                  </td>
                  <td style={styles.tdRight}>
                    <button 
                      style={styles.actionButton}
                      onClick={() => openEditModal(service)}
                      onMouseEnter={(e) => e.currentTarget.style.color = '#2a2a4e'}
                      onMouseLeave={(e) => e.currentTarget.style.color = '#1a1a2e'}
                    >
                      Edit
                    </button>
                    <button 
                      style={styles.deleteButton}
                      onClick={() => handleDelete(service.slug)}
                      onMouseEnter={(e) => e.currentTarget.style.color = '#b91c1c'}
                      onMouseLeave={(e) => e.currentTarget.style.color = '#dc2626'}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <h3 style={styles.modalTitle}>
              {editingService ? 'Edit Service' : 'Add New Service'}
            </h3>
            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Service Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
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
                <label style={styles.label}>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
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
              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Price (₹)</label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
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
                  <label style={styles.label}>Duration (minutes)</label>
                  <input
                    type="number"
                    value={formData.duration_minutes}
                    onChange={(e) => setFormData({...formData, duration_minutes: e.target.value})}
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
                <label style={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={formData.is_discounted}
                    onChange={(e) => setFormData({...formData, is_discounted: e.target.checked})}
                    style={styles.checkbox}
                  />
                  Enable Discount
                </label>
              </div>
              {formData.is_discounted && (
                <div style={styles.formGroup}>
                  <label style={styles.label}>Discount Price (₹)</label>
                  <input
                    type="number"
                    value={formData.discount_price}
                    onChange={(e) => setFormData({...formData, discount_price: e.target.value})}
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
              )}
              <div style={styles.modalButtons}>
                <button 
                  type="submit" 
                  style={styles.submitButton}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#2a2a4e'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#1a1a2e'}
                >
                  {editingService ? 'Update' : 'Create'}
                </button>
                <button 
                  type="button" 
                  style={styles.cancelButton}
                  onClick={() => {
                    setShowModal(false)
                    setEditingService(null)
                    setFormData({
                      name: '',
                      description: '',
                      price: '',
                      duration_minutes: '',
                      is_discounted: false,
                      discount_price: ''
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

export default ManageServices