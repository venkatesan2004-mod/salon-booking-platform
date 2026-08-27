import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { salonAPI } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

const LandingPage = () => {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const [featuredSalons, setFeaturedSalons] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchLocation, setSearchLocation] = useState('')

  useEffect(() => {
    loadMarketingData()
  }, [])

  const loadMarketingData = async () => {
    try {
      setLoading(true)
      const [salonsRes, categoriesRes] = await Promise.all([
        salonAPI.getSalons({ is_featured: true }),
        salonAPI.getCategories()
      ])
      setFeaturedSalons(salonsRes.data.results?.slice(0, 6) || salonsRes.data?.slice(0, 6) || [])
      setCategories(categoriesRes.data?.slice(0, 8) || [])
    } catch (error) {
      console.error('Error loading marketing data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (searchQuery) params.append('search', searchQuery)
    if (searchLocation) params.append('city', searchLocation)
    navigate(`/discover?${params.toString()}`)
  }

  const categoriesData = [
    { name: 'Hair Styling', icon: '💇', color: 'bg-pink-100' },
    { name: 'Makeup', icon: '💄', color: 'bg-rose-100' },
    { name: 'Nail Care', icon: '💅', color: 'bg-purple-100' },
    { name: 'Spa & Massage', icon: '🧖', color: 'bg-blue-100' },
    { name: 'Facial', icon: '✨', color: 'bg-amber-100' },
    { name: 'Bridal', icon: '👰', color: 'bg-red-100' },
    { name: 'Men\'s Grooming', icon: '👨', color: 'bg-teal-100' },
    { name: 'Wellness', icon: '🧘', color: 'bg-green-100' },
  ]

  const testimonials = [
    {
      name: 'Priya Sharma',
      role: 'Regular Customer',
      content: 'GlamourHub made it so easy to find the perfect salon for my wedding makeup. The booking process was seamless!',
      rating: 5
    },
    {
      name: 'Rahul Verma',
      role: 'Salon Owner',
      content: 'Since joining GlamourHub, my salon bookings have increased by 40%. The platform is a game-changer for small businesses.',
      rating: 5
    },
    {
      name: 'Ananya Reddy',
      role: 'Beauty Enthusiast',
      content: 'I love how I can browse services, read reviews, and book appointments all in one place. Highly recommend!',
      rating: 5
    }
  ]

  const features = [
    {
      icon: '🔍',
      title: 'Discover Salons',
      description: 'Find the best salons in your city with real reviews and ratings.'
    },
    {
      icon: '📅',
      title: 'Easy Booking',
      description: 'Book appointments in seconds with our simple and intuitive interface.'
    },
    {
      icon: '👤',
      title: 'Expert Stylists',
      description: 'Choose from verified professionals with proven expertise.'
    },
    {
      icon: '💳',
      title: 'Secure Payments',
      description: 'Pay securely with multiple payment options at your convenience.'
    },
    {
      icon: '📱',
      title: 'Mobile App',
      description: 'Book on-the-go with our mobile app available for iOS and Android.'
    },
    {
      icon: '🤖',
      title: 'AI Assistant',
      description: 'Get personalized recommendations and help from our AI beauty assistant.'
    }
  ]

  return (
    <div>
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center bg-gradient-to-br from-primary-dark via-primary to-primary-light text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-64 h-64 rounded-full bg-white/20 blur-3xl"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 rounded-full bg-gold/20 blur-3xl"></div>
        </div>
        <div className="container relative z-10 py-12">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full mb-6">
              <span className="text-gold">✨</span>
              <span className="text-sm">Trusted by 10,000+ customers</span>
            </div>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-primary leading-tight mb-6">
              Where Beauty <br />
              <span className="text-gold">Meets Luxury</span>
            </h1>
            <p className="text-lg md:text-xl text-white/80 mb-8 max-w-lg">
              Discover premium salons, book expert stylists, and experience the finest beauty services in your city.
            </p>
            
            {/* Search Bar */}
            <form onSubmit={handleSearch} className="flex flex-wrap gap-3 max-w-2xl">
              <div className="flex-1 min-w-[200px]">
                <input
                  type="text"
                  placeholder="Search for services..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-gold"
                />
              </div>
              <div className="flex-1 min-w-[150px]">
                <input
                  type="text"
                  placeholder="Location (city)"
                  value={searchLocation}
                  onChange={(e) => setSearchLocation(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-gold"
                />
              </div>
              <button type="submit" className="btn btn-gold btn-lg">
                Search
              </button>
            </form>

            {/* Stats */}
            <div className="flex flex-wrap gap-8 mt-8">
              <div>
                <p className="text-3xl font-bold">500+</p>
                <p className="text-white/70 text-sm">Salons</p>
              </div>
              <div>
                <p className="text-3xl font-bold">10K+</p>
                <p className="text-white/70 text-sm">Happy Customers</p>
              </div>
              <div>
                <p className="text-3xl font-bold">50K+</p>
                <p className="text-white/70 text-sm">Bookings</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="section bg-white">
        <div className="container">
          <div className="section-title">
            <h2>Popular Services</h2>
            <p>Explore the most sought-after beauty services in your city</p>
          </div>
          <div className="grid grid-4 gap-4">
            {categoriesData.map((cat, index) => (
              <Link
                key={index}
                to={`/discover?category=${cat.name}`}
                className="group p-6 text-center rounded-2xl border border-border-light hover:border-primary hover:shadow-lg transition-all"
              >
                <div className={`w-16 h-16 ${cat.color} rounded-full flex items-center justify-center text-3xl mx-auto mb-3 group-hover:scale-110 transition-transform`}>
                  {cat.icon}
                </div>
                <h4 className="font-semibold">{cat.name}</h4>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Salons */}
      <section className="section bg-gray-50">
        <div className="container">
          <div className="section-title">
            <h2>Featured Salons</h2>
            <p>Discover top-rated salons handpicked for you</p>
          </div>
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="spinner"></div>
            </div>
          ) : featuredSalons.length === 0 ? (
            <p className="text-center text-light">No featured salons available</p>
          ) : (
            <div className="grid grid-3 gap-6">
              {featuredSalons.map((salon) => (
                <Link key={salon.id} to={`/salon/${salon.slug}`} className="card group">
                  <div className="relative h-56 bg-gray-200">
                    {salon.cover_image ? (
                      <img src={salon.cover_image} alt={salon.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-primary-light/10">
                        <span className="text-5xl">💇</span>
                      </div>
                    )}
                    {salon.is_featured && (
                      <span className="absolute top-3 right-3 badge badge-gold">Featured</span>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="text-lg font-semibold mb-1 group-hover:text-primary transition-colors">
                      {salon.name}
                    </h3>
                    <p className="text-light text-sm">📍 {salon.city}, {salon.state}</p>
                    {salon.rating > 0 && (
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-gold">⭐</span>
                        <span className="font-medium">{salon.rating}</span>
                        <span className="text-light text-sm">({salon.total_reviews} reviews)</span>
                      </div>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
          <div className="text-center mt-8">
            <Link to="/discover" className="btn btn-primary btn-lg">
              View All Salons
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="section bg-white">
        <div className="container">
          <div className="section-title">
            <h2>Why Choose GlamourHub</h2>
            <p>Everything you need for the perfect beauty experience</p>
          </div>
          <div className="grid grid-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center p-6 rounded-2xl hover:shadow-lg transition-all">
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h4 className="text-xl font-semibold mb-2">{feature.title}</h4>
                <p className="text-light">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section bg-primary text-white">
        <div className="container">
          <div className="section-title">
            <h2 className="text-white">How It Works</h2>
            <p className="text-white/80">Book your perfect beauty experience in 3 simple steps</p>
          </div>
          <div className="grid grid-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center text-3xl mx-auto mb-4">
                🔍
              </div>
              <h4 className="text-xl font-semibold mb-2">1. Discover</h4>
              <p className="text-white/70">Browse salons, services, and reviews to find what you need</p>
            </div>
            <div className="text-center">
              <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center text-3xl mx-auto mb-4">
                📅
              </div>
              <h4 className="text-xl font-semibold mb-2">2. Book</h4>
              <p className="text-white/70">Select your service, stylist, and preferred time slot</p>
            </div>
            <div className="text-center">
              <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center text-3xl mx-auto mb-4">
                ✨
              </div>
              <h4 className="text-xl font-semibold mb-2">3. Enjoy</h4>
              <p className="text-white/70">Visit the salon and enjoy your premium beauty experience</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section bg-white">
        <div className="container">
          <div className="section-title">
            <h2>What Our Customers Say</h2>
            <p>Real experiences from real people</p>
          </div>
          <div className="grid grid-3 gap-6">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="card p-6">
                <div className="flex items-center gap-1 mb-3">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <span key={i} className="text-gold">⭐</span>
                  ))}
                </div>
                <p className="text-secondary mb-4">"{testimonial.content}"</p>
                <div>
                  <p className="font-semibold">{testimonial.name}</p>
                  <p className="text-light text-sm">{testimonial.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Salon Owner CTA */}
      <section className="section bg-gradient-to-r from-primary to-primary-light text-white">
        <div className="container text-center">
          <h2 className="text-3xl md:text-4xl font-primary mb-4">
            Own a Salon? Join GlamourHub Today!
          </h2>
          <p className="text-white/80 max-w-2xl mx-auto mb-6">
            Grow your business, manage bookings, and connect with thousands of customers looking for beauty services.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/register" className="btn btn-gold btn-lg">
              Get Started
            </Link>
            <Link to="/discover" className="btn btn-outline btn-lg text-white border-white hover:bg-white hover:text-primary">
              Learn More
            </Link>
          </div>
        </div>
      </section>

      {/* Mobile App Section */}
      <section className="section bg-gray-50">
        <div className="container">
          <div className="grid grid-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-primary mb-4">
                Book On The Go
              </h2>
              <p className="text-secondary mb-6">
                Download our mobile app for iOS and Android to book appointments anytime, anywhere.
                Get notifications, manage bookings, and discover new salons on the move.
              </p>
              <div className="flex flex-wrap gap-4">
                <button className="btn btn-primary flex items-center gap-2">
                  <span className="text-xl">📱</span> App Store
                </button>
                <button className="btn btn-secondary flex items-center gap-2">
                  <span className="text-xl">📱</span> Google Play
                </button>
              </div>
            </div>
            <div className="flex justify-center">
              <div className="relative">
                <div className="w-64 h-96 bg-gradient-to-b from-primary to-primary-dark rounded-3xl p-4 shadow-2xl">
                  <div className="w-full h-full bg-white rounded-2xl p-4 flex flex-col items-center justify-center">
                    <span className="text-6xl mb-4">💅</span>
                    <p className="text-center text-secondary font-semibold">GlamourHub App</p>
                    <p className="text-center text-light text-sm">Coming Soon!</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AI Assistant Section */}
      <section className="section bg-white">
        <div className="container">
          <div className="grid grid-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full mb-4">
                <span className="text-2xl">🤖</span>
                <span className="text-primary font-medium">AI-Powered</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-primary mb-4">
                Meet Your Beauty Assistant
              </h2>
              <p className="text-secondary mb-6">
                Our AI-powered chatbot helps you discover salons, find services, check availability,
                and book appointments - all through natural conversation.
              </p>
              <ul className="space-y-2 mb-6">
                <li className="flex items-center gap-2">
                  <span className="text-primary">✓</span>
                  <span>24/7 availability</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-primary">✓</span>
                  <span>Personalized recommendations</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-primary">✓</span>
                  <span>Instant booking assistance</span>
                </li>
              </ul>
              {!isAuthenticated ? (
                <Link to="/register" className="btn btn-primary">
                  Try It Now
                </Link>
              ) : (
                <button className="btn btn-primary" onClick={() => document.querySelector('.fixed.bottom-6.right-6')?.click()}>
                  Open Chat Assistant
                </button>
              )}
            </div>
            <div className="flex justify-center">
              <div className="w-80 h-96 bg-gradient-to-br from-primary/5 to-primary-light/10 rounded-2xl border border-border-light p-6 flex flex-col">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white text-xl">
                    ✨
                  </div>
                  <div>
                    <p className="font-semibold">Beauty Assistant</p>
                    <p className="text-light text-sm">Online</p>
                  </div>
                </div>
                <div className="flex-1 space-y-3">
                  <div className="bg-white rounded-2xl p-3 max-w-[80%] shadow-sm">
                    Hello! How can I help you today?
                  </div>
                  <div className="bg-primary text-white rounded-2xl p-3 max-w-[80%] ml-auto">
                    Find me a good salon for haircut
                  </div>
                  <div className="bg-white rounded-2xl p-3 max-w-[80%] shadow-sm">
                    I found several salons near you. Would you like to see them?
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <input
                    type="text"
                    placeholder="Ask anything..."
                    className="flex-1 px-4 py-2 border rounded-xl focus:ring-2 focus:ring-primary"
                    disabled
                  />
                  <button className="px-4 py-2 bg-primary text-white rounded-xl">
                    ➤
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="section bg-primary-gradient text-white">
        <div className="container text-center">
          <h2 className="text-3xl md:text-4xl font-primary mb-4">
            Ready to Transform Your Beauty Experience?
          </h2>
          <p className="text-white/80 max-w-2xl mx-auto mb-8">
            Join thousands of satisfied customers and book your next beauty appointment today.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/register" className="btn btn-gold btn-lg">
              Get Started Free
            </Link>
            <Link to="/discover" className="btn btn-outline btn-lg text-white border-white hover:bg-white hover:text-primary">
              Browse Salons
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default LandingPage