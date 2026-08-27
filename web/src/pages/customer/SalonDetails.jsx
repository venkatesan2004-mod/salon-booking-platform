import React, { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { salonAPI, serviceAPI, staffAPI, reviewAPI, availabilityAPI } from '../../services/api'
import { toast } from 'react-toastify'

const SalonDetails = () => {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  
  const [salon, setSalon] = useState(null)
  const [services, setServices] = useState([])
  const [staff, setStaff] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedService, setSelectedService] = useState(null)
  const [selectedStaff, setSelectedStaff] = useState(null)
  const [activeTab, setActiveTab] = useState('services')

  const styles = {
    container: {
      backgroundColor: '#ffffff'
    },
    coverContainer: {
      position: 'relative',
      height: '320px',
      background: 'linear-gradient(135deg, rgba(26,26,46,0.2), rgba(22,33,62,0.2))',
      '@media (min-width: 768px)': {
        height: '384px'
      }
    },
    coverImage: {
      width: '100%',
      height: '100%',
      objectFit: 'cover'
    },
    coverPlaceholder: {
      width: '100%',
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '64px'
    },
    coverOverlay: {
      position: 'absolute',
      inset: 0,
      background: 'linear-gradient(to top, rgba(0,0,0,0.5), transparent)'
    },
    coverContent: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      padding: '24px',
      maxWidth: '1200px',
      margin: '0 auto'
    },
    salonInfo: {
      display: 'flex',
      alignItems: 'flex-end',
      gap: '24px'
    },
    logoContainer: {
      width: '96px',
      height: '96px',
      borderRadius: '50%',
      border: '4px solid #ffffff',
      overflow: 'hidden',
      flexShrink: 0
    },
    logoImage: {
      width: '100%',
      height: '100%',
      objectFit: 'cover'
    },
    logoPlaceholder: {
      width: '100%',
      height: '100%',
      backgroundColor: 'rgba(255,255,255,0.2)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '32px'
    },
    salonText: {
      color: '#ffffff'
    },
    salonName: {
      fontSize: 'clamp(1.5rem, 3vw, 2.5rem)',
      fontWeight: 700,
      fontFamily: "'Georgia', serif",
      margin: 0
    },
    salonAddress: {
      color: 'rgba(255,255,255,0.8)',
      margin: 0
    },
    salonMeta: {
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      marginTop: '8px',
      flexWrap: 'wrap'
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
      fontWeight: 600,
      color: '#ffffff'
    },
    ratingCount: {
      color: 'rgba(255,255,255,0.6)'
    },
    metaSeparator: {
      color: 'rgba(255,255,255,0.6)'
    },
    salonPhone: {
      color: 'rgba(255,255,255,0.8)'
    },
    openBadge: {
      display: 'inline-block',
      padding: '4px 12px',
      borderRadius: '9999px',
      fontSize: '12px',
      fontWeight: 600,
      backgroundColor: '#d1fae5',
      color: '#065f46'
    },
    contentContainer: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '32px 20px'
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: '1fr',
      gap: '32px'
    },
    mainContent: {
      gridColumn: '1 / -1'
    },
    tabsContainer: {
      display: 'flex',
      gap: '16px',
      borderBottom: '1px solid #e5e7eb',
      marginBottom: '24px',
      overflowX: 'auto'
    },
    tabButton: (isActive) => ({
      padding: '8px 16px',
      fontWeight: 500,
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      fontSize: '15px',
      color: isActive ? '#1a1a2e' : '#888',
      borderBottom: isActive ? '2px solid #1a1a2e' : '2px solid transparent',
      transition: 'all 0.2s ease',
      whiteSpace: 'nowrap'
    }),
    servicesContainer: {
      display: 'flex',
      flexDirection: 'column',
      gap: '16px'
    },
    serviceCard: (isSelected) => ({
      padding: '16px',
      border: `1px solid ${isSelected ? '#1a1a2e' : '#f0f0f0'}`,
      borderRadius: '8px',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      backgroundColor: isSelected ? 'rgba(26,26,46,0.05)' : 'transparent'
    }),
    serviceRow: {
      display: 'flex',
      flexDirection: 'column',
      gap: '16px'
    },
    serviceContent: {
      flex: 1
    },
    serviceName: {
      fontWeight: 600,
      color: '#1a1a2e',
      margin: 0
    },
    serviceDesc: {
      color: '#888',
      fontSize: '14px',
      margin: 0
    },
    serviceMeta: {
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      marginTop: '8px',
      fontSize: '14px',
      flexWrap: 'wrap'
    },
    servicePrice: {
      fontSize: '20px',
      fontWeight: 700,
      color: '#1a1a2e'
    },
    serviceDiscount: {
      fontSize: '12px',
      color: '#059669'
    },
    bookButton: {
      padding: '6px 16px',
      backgroundColor: '#1a1a2e',
      color: '#ffffff',
      border: 'none',
      borderRadius: '6px',
      fontSize: '14px',
      fontWeight: 500,
      cursor: 'pointer',
      transition: 'background 0.3s ease'
    },
    staffGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '16px'
    },
    staffCard: (isSelected) => ({
      padding: '16px',
      border: `1px solid ${isSelected ? '#1a1a2e' : '#f0f0f0'}`,
      borderRadius: '8px',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      backgroundColor: isSelected ? 'rgba(26,26,46,0.05)' : 'transparent'
    }),
    staffRow: {
      display: 'flex',
      alignItems: 'center',
      gap: '16px'
    },
    staffAvatar: {
      width: '64px',
      height: '64px',
      borderRadius: '50%',
      objectFit: 'cover'
    },
    staffAvatarPlaceholder: {
      width: '64px',
      height: '64px',
      borderRadius: '50%',
      backgroundColor: 'rgba(26,26,46,0.1)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '24px'
    },
    staffInfo: {
      flex: 1
    },
    staffName: {
      fontWeight: 600,
      color: '#1a1a2e',
      margin: 0
    },
    staffSpecialization: {
      color: '#888',
      fontSize: '14px',
      margin: 0
    },
    staffMetaRow: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginTop: '4px',
      fontSize: '14px',
      flexWrap: 'wrap'
    },
    primaryBadge: {
      display: 'inline-block',
      padding: '2px 10px',
      borderRadius: '9999px',
      fontSize: '12px',
      fontWeight: 600,
      backgroundColor: '#dbeafe',
      color: '#1e40af'
    },
    reviewsHeader: {
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      padding: '16px',
      backgroundColor: '#f9fafb',
      borderRadius: '8px'
    },
    reviewsRating: {
      fontSize: '36px',
      fontWeight: 700,
      fontFamily: "'Georgia', serif",
      color: '#1a1a2e',
      margin: 0
    },
    reviewsStars: {
      color: '#d4af37'
    },
    reviewsCount: {
      color: '#888',
      fontSize: '14px',
      margin: 0
    },
    reviewItem: {
      borderBottom: '1px solid #f0f0f0',
      paddingBottom: '16px',
      marginBottom: '16px'
    },
    reviewHeader: {
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      flexWrap: 'wrap'
    },
    reviewName: {
      fontWeight: 600,
      color: '#1a1a2e',
      margin: 0
    },
    reviewDate: {
      color: '#888',
      fontSize: '14px',
      marginLeft: 'auto'
    },
    reviewComment: {
      color: '#555',
      marginTop: '8px'
    },
    aboutSection: {
      display: 'flex',
      flexDirection: 'column',
      gap: '16px'
    },
    aboutText: {
      color: '#555'
    },
    sectionTitle: {
      fontWeight: 600,
      color: '#1a1a2e',
      marginBottom: '8px'
    },
    amenitiesContainer: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '8px'
    },
    amenityBadge: {
      display: 'inline-block',
      padding: '4px 12px',
      borderRadius: '9999px',
      fontSize: '12px',
      fontWeight: 600,
      backgroundColor: '#dbeafe',
      color: '#1e40af'
    },
    hoursGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '8px'
    },
    hourRow: {
      display: 'flex',
      justifyContent: 'space-between',
      fontSize: '14px',
      borderBottom: '1px solid #f0f0f0',
      paddingBottom: '4px'
    },
    hourDay: {
      color: '#555'
    },
    hourTime: {
      color: '#888'
    },
    sidebar: {
      position: 'relative'
    },
    sidebarCard: {
      position: 'sticky',
      top: '96px',
      backgroundColor: '#ffffff',
      border: '1px solid #f0f0f0',
      borderRadius: '12px',
      padding: '24px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.06)'
    },
    sidebarTitle: {
      fontSize: '20px',
      fontWeight: 700,
      fontFamily: "'Georgia', serif",
      color: '#1a1a2e',
      marginBottom: '16px'
    },
    formGroup: {
      marginBottom: '16px'
    },
    label: {
      display: 'block',
      fontSize: '14px',
      fontWeight: 500,
      color: '#555',
      marginBottom: '4px'
    },
    select: {
      width: '100%',
      padding: '8px 12px',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      fontSize: '15px',
      outline: 'none',
      transition: 'all 0.2s ease',
      backgroundColor: '#ffffff'
    },
    sidebarBookButton: {
      width: '100%',
      padding: '10px',
      backgroundColor: '#1a1a2e',
      color: '#ffffff',
      border: 'none',
      borderRadius: '8px',
      fontSize: '16px',
      fontWeight: 500,
      cursor: 'pointer',
      transition: 'background 0.3s ease'
    },
    sidebarBookButtonDisabled: {
      width: '100%',
      padding: '10px',
      backgroundColor: '#888',
      color: '#ffffff',
      border: 'none',
      borderRadius: '8px',
      fontSize: '16px',
      fontWeight: 500,
      cursor: 'not-allowed'
    },
    selectedServiceBox: {
      marginTop: '16px',
      padding: '12px',
      backgroundColor: '#f9fafb',
      borderRadius: '8px'
    },
    selectedServiceName: {
      fontWeight: 600,
      color: '#1a1a2e',
      margin: 0
    },
    selectedServicePrice: {
      color: '#1a1a2e',
      fontWeight: 700
    },
    selectedServiceDuration: {
      color: '#888',
      fontSize: '14px',
      margin: 0
    },
    selectedServiceStaff: {
      color: '#555',
      fontSize: '14px',
      margin: 0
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
    },
    notFound: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '48px 20px',
      textAlign: 'center'
    },
    notFoundTitle: {
      fontSize: '24px',
      color: '#1a1a2e',
      marginBottom: '16px'
    },
    notFoundLink: {
      display: 'inline-block',
      padding: '10px 32px',
      backgroundColor: '#1a1a2e',
      color: '#ffffff',
      textDecoration: 'none',
      borderRadius: '8px',
      fontWeight: 500,
      transition: 'background 0.3s ease'
    },
    emptyState: {
      textAlign: 'center',
      padding: '32px',
      color: '#888'
    },
    colSpan2: {
      gridColumn: '1 / -1'
    }
  }

  useEffect(() => {
    loadSalonData()
  }, [slug])

  const loadSalonData = async () => {
    try {
      setLoading(true)
      
      const salonRes = await salonAPI.getSalon(slug)
      const salonData = salonRes.data
      setSalon(salonData)
      
      const [servicesRes, staffRes, reviewsRes] = await Promise.all([
        serviceAPI.getServices({ salon: salonData.id }),
        staffAPI.getStaff({ salon: salonData.id }),
        reviewAPI.getReviews({ salon: salonData.id })
      ])
      
      setServices(servicesRes.data.results || servicesRes.data || [])
      setStaff(staffRes.data.results || staffRes.data || [])
      setReviews(reviewsRes.data.results || reviewsRes.data || [])
      
    } catch (error) {
      console.error('Error loading salon:', error)
      toast.error('Failed to load salon details')
    } finally {
      setLoading(false)
    }
  }

  const handleBookNow = () => {
    if (!isAuthenticated) {
      toast.info('Please login to book an appointment')
      navigate('/login')
      return
    }
    navigate(`/booking/${slug}`, { 
      state: { 
        serviceId: selectedService?.id,
        staffId: selectedStaff?.id 
      } 
    })
  }

  const getWorkingHours = () => {
    if (!salon?.working_hours) return []
    return salon.working_hours
  }

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
      </div>
    )
  }

  if (!salon) {
    return (
      <div style={styles.notFound}>
        <h2 style={styles.notFoundTitle}>Salon not found</h2>
        <Link to="/discover" style={styles.notFoundLink}>Browse Salons</Link>
      </div>
    )
  }

  const workingHours = getWorkingHours()
  const amenities = salon.amenities || []
  const hasAmenities = amenities.length > 0
  const hasWorkingHours = workingHours.length > 0

  return (
    <div style={styles.container}>
      <div style={styles.coverContainer}>
        {salon.cover_image ? (
          <img 
            src={salon.cover_image} 
            alt={salon.name}
            style={styles.coverImage}
          />
        ) : (
          <div style={styles.coverPlaceholder}>💇</div>
        )}
        <div style={styles.coverOverlay}></div>
        <div style={styles.coverContent}>
          <div style={styles.salonInfo}>
            <div style={styles.logoContainer}>
              {salon.logo ? (
                <img 
                  src={salon.logo} 
                  alt={salon.name}
                  style={styles.logoImage}
                />
              ) : (
                <div style={styles.logoPlaceholder}>💄</div>
              )}
            </div>
            <div style={styles.salonText}>
              <h1 style={styles.salonName}>{salon.name}</h1>
              <p style={styles.salonAddress}>
                📍 {salon.address}, {salon.city}, {salon.state}
              </p>
              <div style={styles.salonMeta}>
                {salon.rating > 0 && (
                  <span style={styles.ratingContainer}>
                    <span style={styles.ratingStar}>⭐</span>
                    <span style={styles.ratingValue}>{salon.rating}</span>
                    <span style={styles.ratingCount}>({salon.total_reviews} reviews)</span>
                  </span>
                )}
                <span style={styles.metaSeparator}>•</span>
                <span style={styles.salonPhone}>{salon.phone}</span>
                {salon.status === 'ACTIVE' && (
                  <span style={styles.openBadge}>Open</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={styles.contentContainer}>
        <div style={styles.grid}>
          <div style={styles.mainContent}>
            <div style={styles.tabsContainer}>
              {['services', 'staff', 'reviews', 'about'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  style={styles.tabButton(activeTab === tab)}
                  onMouseEnter={(e) => {
                    if (activeTab !== tab) {
                      e.currentTarget.style.color = '#1a1a2e'
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (activeTab !== tab) {
                      e.currentTarget.style.color = '#888'
                    }
                  }}
                >
                  {tab === 'services' && '💆 Services'}
                  {tab === 'staff' && '👤 Staff'}
                  {tab === 'reviews' && '⭐ Reviews'}
                  {tab === 'about' && '📋 About'}
                </button>
              ))}
            </div>

            {activeTab === 'services' && (
              <div style={styles.servicesContainer}>
                {services.length === 0 ? (
                  <div style={styles.emptyState}>No services available</div>
                ) : (
                  services.map((service) => (
                    <div 
                      key={service.id}
                      style={styles.serviceCard(selectedService?.id === service.id)}
                      onClick={() => setSelectedService(service)}
                      onMouseEnter={(e) => {
                        if (selectedService?.id !== service.id) {
                          e.currentTarget.style.borderColor = 'rgba(26,26,46,0.5)'
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (selectedService?.id !== service.id) {
                          e.currentTarget.style.borderColor = '#f0f0f0'
                        }
                      }}
                    >
                      <div style={styles.serviceRow}>
                        <div style={styles.serviceContent}>
                          <h4 style={styles.serviceName}>{service.name}</h4>
                          <p style={styles.serviceDesc}>{service.description}</p>
                          <div style={styles.serviceMeta}>
                            <span>⏱️ {service.duration_minutes} min</span>
                            {service.is_discounted && (
                              <span style={{textDecoration: 'line-through', color: '#888'}}>
                                ₹{service.price}
                              </span>
                            )}
                          </div>
                        </div>
                        <div style={{textAlign: 'right'}}>
                          <p style={styles.servicePrice}>₹{service.final_price}</p>
                          {service.is_discounted && (
                            <span style={styles.serviceDiscount}>
                              Save {Math.round((1 - service.final_price/service.price) * 100)}%
                            </span>
                          )}
                          <button 
                            style={styles.bookButton}
                            onClick={(e) => {
                              e.stopPropagation()
                              setSelectedService(service)
                              navigate(`/booking/${slug}`, { state: { serviceId: service.id } })
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#2a2a4e'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#1a1a2e'}
                          >
                            Book Now
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'staff' && (
              <div style={styles.staffGrid}>
                {staff.length === 0 ? (
                  <p style={{...styles.emptyState, ...styles.colSpan2}}>No staff members</p>
                ) : (
                  staff.map((member) => (
                    <div 
                      key={member.id}
                      style={styles.staffCard(selectedStaff?.id === member.id)}
                      onClick={() => setSelectedStaff(member)}
                      onMouseEnter={(e) => {
                        if (selectedStaff?.id !== member.id) {
                          e.currentTarget.style.borderColor = 'rgba(26,26,46,0.5)'
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (selectedStaff?.id !== member.id) {
                          e.currentTarget.style.borderColor = '#f0f0f0'
                        }
                      }}
                    >
                      <div style={styles.staffRow}>
                        {member.profile_image ? (
                          <img 
                            src={member.profile_image} 
                            alt={member.display_name}
                            style={styles.staffAvatar}
                          />
                        ) : (
                          <div style={styles.staffAvatarPlaceholder}>💆</div>
                        )}
                        <div style={styles.staffInfo}>
                          <h4 style={styles.staffName}>{member.display_name}</h4>
                          <p style={styles.staffSpecialization}>{member.specialization || 'General'}</p>
                          <div style={styles.staffMetaRow}>
                            {member.rating > 0 && (
                              <span style={styles.ratingContainer}>
                                <span style={styles.ratingStar}>⭐</span>
                                {member.rating}
                              </span>
                            )}
                            <span style={{color: '#ddd'}}>•</span>
                            <span style={{color: '#888'}}>{member.experience_years || 0} years</span>
                            {member.is_primary && (
                              <span style={styles.primaryBadge}>Primary</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div>
                <div style={styles.reviewsHeader}>
                  <div style={{textAlign: 'center'}}>
                    <p style={styles.reviewsRating}>{salon.rating || 0}</p>
                    <div style={styles.reviewsStars}>
                      {[...Array(Math.round(salon.rating || 0))].map((_, i) => (
                        <span key={i}>⭐</span>
                      ))}
                    </div>
                    <p style={styles.reviewsCount}>{salon.total_reviews} reviews</p>
                  </div>
                </div>

                {reviews.length === 0 ? (
                  <p style={styles.emptyState}>No reviews yet</p>
                ) : (
                  reviews.map((review) => (
                    <div key={review.id} style={styles.reviewItem}>
                      <div style={styles.reviewHeader}>
                        <div>
                          <p style={styles.reviewName}>{review.customer_name || 'Anonymous'}</p>
                          <div style={styles.reviewsStars}>
                            {[...Array(review.rating)].map((_, i) => (
                              <span key={i}>⭐</span>
                            ))}
                          </div>
                        </div>
                        <span style={styles.reviewDate}>
                          {review.created_at ? new Date(review.created_at).toLocaleDateString() : 'Recently'}
                        </span>
                      </div>
                      <p style={styles.reviewComment}>{review.comment}</p>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'about' && (
              <div style={styles.aboutSection}>
                <p style={styles.aboutText}>{salon.description}</p>
                <div>
                  <h4 style={styles.sectionTitle}>Contact Information</h4>
                  <p style={{color: '#888'}}>📞 {salon.phone}</p>
                  <p style={{color: '#888'}}>📧 {salon.email}</p>
                  <p style={{color: '#888'}}>📍 {salon.address}, {salon.city}, {salon.state} - {salon.postal_code}</p>
                </div>
                {hasAmenities && (
                  <div>
                    <h4 style={styles.sectionTitle}>Amenities</h4>
                    <div style={styles.amenitiesContainer}>
                      {amenities.map((amenity) => (
                        <span key={amenity.id || amenity.name} style={styles.amenityBadge}>
                          {amenity.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {hasWorkingHours && (
                  <div>
                    <h4 style={styles.sectionTitle}>Working Hours</h4>
                    <div style={styles.hoursGrid}>
                      {workingHours.map((hour) => (
                        <div key={hour.id} style={styles.hourRow}>
                          <span style={styles.hourDay}>{hour.day_display || hour.day}</span>
                          <span style={styles.hourTime}>
                            {hour.is_open ? `${hour.start_time} - ${hour.end_time}` : 'Closed'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div style={styles.sidebar}>
            <div style={styles.sidebarCard}>
              <h3 style={styles.sidebarTitle}>Quick Booking</h3>
              
              <div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Select Service</label>
                  <select 
                    style={styles.select}
                    value={selectedService?.id || ''}
                    onChange={(e) => {
                      const service = services.find(s => s.id === parseInt(e.target.value))
                      setSelectedService(service)
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = '#1a1a2e'
                      e.currentTarget.style.boxShadow = '0 0 0 3px rgba(26,26,46,0.08)'
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = '#e5e7eb'
                      e.currentTarget.style.boxShadow = 'none'
                    }}
                  >
                    <option value="">Choose a service</option>
                    {services.map(s => (
                      <option key={s.id} value={s.id}>{s.name} - ₹{s.final_price}</option>
                    ))}
                  </select>
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Select Stylist (Optional)</label>
                  <select 
                    style={styles.select}
                    value={selectedStaff?.id || ''}
                    onChange={(e) => {
                      const staffMember = staff.find(s => s.id === parseInt(e.target.value))
                      setSelectedStaff(staffMember)
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = '#1a1a2e'
                      e.currentTarget.style.boxShadow = '0 0 0 3px rgba(26,26,46,0.08)'
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = '#e5e7eb'
                      e.currentTarget.style.boxShadow = 'none'
                    }}
                  >
                    <option value="">Any stylist</option>
                    {staff.map(s => (
                      <option key={s.id} value={s.id}>{s.display_name}</option>
                    ))}
                  </select>
                </div>

                <button 
                  style={selectedService ? styles.sidebarBookButton : styles.sidebarBookButtonDisabled}
                  onClick={handleBookNow}
                  disabled={!selectedService}
                  onMouseEnter={(e) => {
                    if (selectedService) {
                      e.currentTarget.style.backgroundColor = '#2a2a4e'
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedService) {
                      e.currentTarget.style.backgroundColor = '#1a1a2e'
                    }
                  }}
                >
                  {!selectedService ? 'Select a service first' : 'Book Now'}
                </button>

                {selectedService && (
                  <div style={styles.selectedServiceBox}>
                    <p style={styles.selectedServiceName}>{selectedService.name}</p>
                    <p style={styles.selectedServicePrice}>₹{selectedService.final_price}</p>
                    <p style={styles.selectedServiceDuration}>⏱️ {selectedService.duration_minutes} minutes</p>
                    {selectedStaff && (
                      <p style={styles.selectedServiceStaff}>💆 With {selectedStaff.display_name}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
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

export default SalonDetails