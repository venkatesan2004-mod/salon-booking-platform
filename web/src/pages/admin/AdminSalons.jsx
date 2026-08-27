import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { salonAPI } from '../../services/api'
import { toast } from 'react-toastify'

const AdminSalons = () => {
  const [salons, setSalons] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('ALL')

  const styles = {
    container: {
      padding: '0'
    },
    header: {
      display: 'flex',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: '16px',
      marginBottom: '24px'
    },
    title: {
      fontSize: 'clamp(1.5rem, 2.5vw, 2rem)',
      fontWeight: 700,
      color: '#1a1a2e',
      fontFamily: "'Georgia', serif",
      margin: 0
    },
    controls: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '12px',
      alignItems: 'center'
    },
    searchInput: {
      padding: '8px 16px',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      fontSize: '15px',
      outline: 'none',
      transition: 'all 0.2s ease',
      backgroundColor: '#ffffff',
      minWidth: '200px'
    },
    filterContainer: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '6px'
    },
    filterButton: (isActive) => ({
      padding: '6px 14px',
      borderRadius: '9999px',
      fontSize: '14px',
      border: 'none',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      backgroundColor: isActive ? '#1a1a2e' : '#f3f4f6',
      color: isActive ? '#ffffff' : '#555'
    }),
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
      minWidth: '700px'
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
    thRight: {
      textAlign: 'right',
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
    salonName: {
      fontWeight: 500,
      color: '#1a1a2e',
      margin: 0
    },
    salonSlug: {
      fontSize: '14px',
      color: '#888',
      margin: 0
    },
    ownerName: {
      color: '#555'
    },
    locationCity: {
      margin: 0,
      color: '#1a1a2e'
    },
    locationState: {
      fontSize: '14px',
      color: '#888',
      margin: 0
    },
    ratingContainer: {
      display: 'flex',
      alignItems: 'center',
      gap: '4px'
    },
    ratingStar: {
      color: '#d4af37'
    },
    ratingValue: {
      color: '#1a1a2e'
    },
    ratingCount: {
      color: '#888',
      fontSize: '14px'
    },
    noReviews: {
      color: '#888'
    },
    badge: (status) => {
      const colors = {
        'ACTIVE': { bg: '#d1fae5', text: '#065f46' },
        'PENDING': { bg: '#fef3c7', text: '#92400e' },
        'SUSPENDED': { bg: '#fecaca', text: '#991b1b' },
        'CLOSED': { bg: '#f3f4f6', text: '#4b5563' }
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
    actionContainer: {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: '8px'
    },
    viewLink: {
      color: '#1a1a2e',
      textDecoration: 'none',
      fontSize: '14px',
      transition: 'color 0.2s ease'
    },
    activateButton: {
      background: 'none',
      border: 'none',
      color: '#059669',
      cursor: 'pointer',
      fontSize: '14px',
      transition: 'color 0.2s ease'
    },
    suspendButton: {
      background: 'none',
      border: 'none',
      color: '#d97706',
      cursor: 'pointer',
      fontSize: '14px',
      transition: 'color 0.2s ease'
    },
    emptyState: {
      textAlign: 'center',
      padding: '32px',
      color: '#888'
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
    loadSalons()
  }, [])

  const loadSalons = async () => {
    try {
      setLoading(true)
      const response = await salonAPI.getSalons()
      setSalons(response.data.results || response.data || [])
    } catch (error) {
      console.error('Error loading salons:', error)
      toast.error('Failed to load salons')
    } finally {
      setLoading(false)
    }
  }

  const handleStatusUpdate = async (slug, status) => {
    try {
      await salonAPI.updateSalon(slug, { status })
      toast.success(`Salon ${status.toLowerCase()} successfully`)
      loadSalons()
    } catch (error) {
      toast.error('Failed to update salon status')
    }
  }

  const filteredSalons = salons.filter(salon => {
    const matchesSearch = salon.name?.toLowerCase().includes(search.toLowerCase()) ||
                         salon.city?.toLowerCase().includes(search.toLowerCase())
    const matchesFilter = filter === 'ALL' || salon.status === filter
    return matchesSearch && matchesFilter
  })

  const statusOptions = [
    { value: 'ALL', label: 'All' },
    { value: 'PENDING', label: 'Pending' },
    { value: 'ACTIVE', label: 'Active' },
    { value: 'SUSPENDED', label: 'Suspended' },
    { value: 'CLOSED', label: 'Closed' }
  ]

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
        <h2 style={styles.title}>Salons Management</h2>
        <div style={styles.controls}>
          <input
            type="text"
            placeholder="Search salons..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={styles.searchInput}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = '#1a1a2e'
              e.currentTarget.style.boxShadow = '0 0 0 3px rgba(26,26,46,0.08)'
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = '#e5e7eb'
              e.currentTarget.style.boxShadow = 'none'
            }}
          />
          <div style={styles.filterContainer}>
            {statusOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setFilter(opt.value)}
                style={styles.filterButton(filter === opt.value)}
                onMouseEnter={(e) => {
                  if (filter !== opt.value) {
                    e.currentTarget.style.backgroundColor = '#e5e7eb'
                  }
                }}
                onMouseLeave={(e) => {
                  if (filter !== opt.value) {
                    e.currentTarget.style.backgroundColor = '#f3f4f6'
                  }
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={styles.tableContainer}>
        <table style={styles.table}>
          <thead style={styles.tableHead}>
            <tr>
              <th style={styles.th}>Salon</th>
              <th style={styles.th}>Owner</th>
              <th style={styles.th}>Location</th>
              <th style={styles.th}>Rating</th>
              <th style={styles.th}>Status</th>
              <th style={styles.thRight}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredSalons.length === 0 ? (
              <tr>
                <td colSpan="6" style={styles.emptyState}>
                  No salons found
                </td>
              </tr>
            ) : (
              filteredSalons.map((salon) => (
                <tr key={salon.id} style={{ borderTop: '1px solid #f0f0f0' }}>
                  <td style={styles.td}>
                    <div>
                      <p style={styles.salonName}>{salon.name}</p>
                      <p style={styles.salonSlug}>{salon.slug}</p>
                    </div>
                  </td>
                  <td style={styles.td}>
                    <span style={styles.ownerName}>{salon.owner?.name || 'N/A'}</span>
                  </td>
                  <td style={styles.td}>
                    <div>
                      <p style={styles.locationCity}>{salon.city}</p>
                      <p style={styles.locationState}>{salon.state}</p>
                    </div>
                  </td>
                  <td style={styles.td}>
                    {salon.rating > 0 ? (
                      <span style={styles.ratingContainer}>
                        <span style={styles.ratingStar}>⭐</span>
                        <span style={styles.ratingValue}>{salon.rating}</span>
                        <span style={styles.ratingCount}>({salon.total_reviews})</span>
                      </span>
                    ) : (
                      <span style={styles.noReviews}>No reviews</span>
                    )}
                  </td>
                  <td style={styles.td}>
                    <span style={styles.badge(salon.status)}>
                      {salon.status}
                    </span>
                  </td>
                  <td style={styles.tdRight}>
                    <div style={styles.actionContainer}>
                      <Link 
                        to={`/salon/${salon.slug}`} 
                        style={styles.viewLink}
                        target="_blank"
                        onMouseEnter={(e) => e.currentTarget.style.color = '#2a2a4e'}
                        onMouseLeave={(e) => e.currentTarget.style.color = '#1a1a2e'}
                      >
                        View
                      </Link>
                      {salon.status !== 'ACTIVE' && (
                        <button 
                          style={styles.activateButton}
                          onClick={() => handleStatusUpdate(salon.slug, 'ACTIVE')}
                          onMouseEnter={(e) => e.currentTarget.style.color = '#047857'}
                          onMouseLeave={(e) => e.currentTarget.style.color = '#059669'}
                        >
                          Activate
                        </button>
                      )}
                      {salon.status === 'ACTIVE' && (
                        <button 
                          style={styles.suspendButton}
                          onClick={() => handleStatusUpdate(salon.slug, 'SUSPENDED')}
                          onMouseEnter={(e) => e.currentTarget.style.color = '#b45309'}
                          onMouseLeave={(e) => e.currentTarget.style.color = '#d97706'}
                        >
                          Suspend
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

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

export default AdminSalons