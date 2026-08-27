import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { salonAPI } from '../../services/api'

const Discover = () => {
  const [salons, setSalons] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [categories, setCategories] = useState([])

  const styles = {
    section: {
      padding: '60px 20px',
      backgroundColor: '#ffffff'
    },
    container: {
      maxWidth: '1200px',
      margin: '0 auto'
    },
    sectionTitle: {
      textAlign: 'center',
      marginBottom: '40px'
    },
    sectionTitleH2: {
      fontSize: 'clamp(1.8rem, 3vw, 2.5rem)',
      fontWeight: 700,
      color: '#1a1a2e',
      marginBottom: '8px',
      fontFamily: "'Georgia', serif"
    },
    sectionTitleP: {
      color: '#888',
      fontSize: '1.1rem'
    },
    searchContainer: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '16px',
      marginBottom: '32px'
    },
    searchInput: {
      flex: 1,
      minWidth: '200px',
      padding: '12px 16px',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      fontSize: '16px',
      outline: 'none',
      transition: 'all 0.2s ease'
    },
    searchSelect: {
      padding: '12px 16px',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      fontSize: '16px',
      outline: 'none',
      transition: 'all 0.2s ease',
      backgroundColor: '#ffffff',
      minWidth: '180px'
    },
    searchButton: {
      padding: '12px 32px',
      backgroundColor: '#1a1a2e',
      color: '#ffffff',
      border: 'none',
      borderRadius: '8px',
      fontSize: '16px',
      fontWeight: 500,
      cursor: 'pointer',
      transition: 'background 0.3s ease'
    },
    loadingContainer: {
      display: 'flex',
      justifyContent: 'center',
      padding: '48px 0'
    },
    spinner: {
      width: '40px',
      height: '40px',
      border: '4px solid #e5e7eb',
      borderTop: '4px solid #1a1a2e',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite'
    },
    noResults: {
      textAlign: 'center',
      padding: '48px 0'
    },
    noResultsText: {
      color: '#888',
      fontSize: '1.125rem'
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
      gap: '24px'
    },
    card: {
      textDecoration: 'none',
      color: 'inherit',
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      overflow: 'hidden',
      boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
      transition: 'all 0.3s ease',
      border: '1px solid #f0f0f0'
    },
    cardImageContainer: {
      position: 'relative',
      height: '192px',
      backgroundColor: '#f3f4f6'
    },
    cardImage: {
      width: '100%',
      height: '100%',
      objectFit: 'cover'
    },
    cardImagePlaceholder: {
      width: '100%',
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, rgba(26,26,46,0.1), rgba(22,33,62,0.1))',
      fontSize: '40px'
    },
    featuredBadge: {
      position: 'absolute',
      top: '12px',
      right: '12px',
      backgroundColor: '#d4af37',
      color: '#ffffff',
      padding: '4px 12px',
      borderRadius: '9999px',
      fontSize: '12px',
      fontWeight: 600
    },
    cardBody: {
      padding: '16px'
    },
    cardTitle: {
      fontSize: '1.125rem',
      fontWeight: 600,
      marginBottom: '4px',
      color: '#1a1a2e',
      transition: 'color 0.2s ease'
    },
    cardLocation: {
      color: '#888',
      fontSize: '14px',
      marginBottom: '8px'
    },
    cardRating: {
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      fontSize: '14px'
    },
    ratingStar: {
      color: '#d4af37'
    },
    ratingNumber: {
      fontWeight: 500,
      color: '#1a1a2e'
    },
    ratingCount: {
      color: '#888'
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [salonsRes, categoriesRes] = await Promise.all([
        salonAPI.getSalons(),
        salonAPI.getCategories()
      ])
      setSalons(salonsRes.data.results || salonsRes.data || [])
      setCategories(categoriesRes.data || [])
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async () => {
    try {
      setLoading(true)
      const params = {}
      if (search) params.search = search
      if (category) params.category = category
      const response = await salonAPI.getSalons(params)
      setSalons(response.data.results || response.data || [])
    } catch (error) {
      console.error('Search error:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.section}>
      <div style={styles.container}>
        <div style={styles.sectionTitle}>
          <h2 style={styles.sectionTitleH2}>Discover Salons</h2>
          <p style={styles.sectionTitleP}>Find the perfect salon for your beauty needs</p>
        </div>

        <div style={styles.searchContainer}>
          <input
            type="text"
            placeholder="Search salons..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={styles.searchInput}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = '#1a1a2e'
              e.currentTarget.style.boxShadow = '0 0 0 3px rgba(26,26,46,0.1)'
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = '#e5e7eb'
              e.currentTarget.style.boxShadow = 'none'
            }}
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            style={styles.searchSelect}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = '#1a1a2e'
              e.currentTarget.style.boxShadow = '0 0 0 3px rgba(26,26,46,0.1)'
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = '#e5e7eb'
              e.currentTarget.style.boxShadow = 'none'
            }}
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          <button 
            onClick={handleSearch} 
            style={styles.searchButton}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#2a2a4e'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#1a1a2e'}
          >
            Search
          </button>
        </div>

        {loading ? (
          <div style={styles.loadingContainer}>
            <div style={styles.spinner}></div>
          </div>
        ) : salons.length === 0 ? (
          <div style={styles.noResults}>
            <p style={styles.noResultsText}>No salons found</p>
          </div>
        ) : (
          <div style={styles.grid}>
            {salons.map((salon) => (
              <Link 
                key={salon.id} 
                to={`/salon/${salon.slug}`} 
                style={styles.card}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.12)'
                  e.currentTarget.style.transform = 'translateY(-4px)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.08)'
                  e.currentTarget.style.transform = 'translateY(0)'
                }}
              >
                <div style={styles.cardImageContainer}>
                  {salon.cover_image ? (
                    <img
                      src={salon.cover_image}
                      alt={salon.name}
                      style={styles.cardImage}
                    />
                  ) : (
                    <div style={styles.cardImagePlaceholder}>
                      💇
                    </div>
                  )}
                  {salon.is_featured && (
                    <span style={styles.featuredBadge}>
                      Featured
                    </span>
                  )}
                </div>
                <div style={styles.cardBody}>
                  <h3 
                    style={styles.cardTitle}
                    onMouseEnter={(e) => {
                      if (e.currentTarget.closest('a')) {
                        e.currentTarget.style.color = '#1a1a2e'
                      }
                    }}
                  >
                    {salon.name}
                  </h3>
                  <p style={styles.cardLocation}>
                    📍 {salon.city}, {salon.state}
                  </p>
                  {salon.rating > 0 && (
                    <div style={styles.cardRating}>
                      <span style={styles.ratingStar}>⭐</span>
                      <span style={styles.ratingNumber}>{salon.rating}</span>
                      <span style={styles.ratingCount}>({salon.total_reviews} reviews)</span>
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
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

export default Discover