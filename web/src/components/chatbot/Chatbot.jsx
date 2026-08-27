import React, { useState, useEffect, useRef } from 'react'
import { useAuth } from '../../context/AuthContext'
import { chatbotAPI } from '../../services/api'
import { toast } from 'react-toastify'
import { motion, AnimatePresence } from 'framer-motion'

const Chatbot = () => {
  const { isAuthenticated, user } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [conversationId, setConversationId] = useState(null)
  const [suggestions, setSuggestions] = useState([])
  const messagesEndRef = useRef(null)

  const styles = {
    chatButton: {
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      zIndex: 50,
      width: '56px',
      height: '56px',
      borderRadius: '50%',
      backgroundColor: '#1a1a2e',
      color: '#ffffff',
      border: 'none',
      boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
      cursor: 'pointer',
      fontSize: '24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'all 0.3s ease'
    },
    chatWindow: {
      position: 'fixed',
      bottom: '96px',
      right: '24px',
      zIndex: 50,
      width: '384px',
      maxWidth: 'calc(100vw - 2rem)',
      height: '600px',
      maxHeight: '80vh',
      backgroundColor: '#ffffff',
      borderRadius: '16px',
      boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden'
    },
    header: {
      background: 'linear-gradient(135deg, #1a1a2e, #16213e)',
      color: '#ffffff',
      padding: '16px',
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
    },
    headerIcon: {
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      backgroundColor: 'rgba(255,255,255,0.2)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '20px'
    },
    headerContent: {
      flex: 1
    },
    headerTitle: {
      fontWeight: 600,
      margin: 0,
      fontSize: '16px'
    },
    headerStatus: {
      fontSize: '12px',
      color: 'rgba(255,255,255,0.8)',
      margin: 0
    },
    headerClose: {
      background: 'none',
      border: 'none',
      color: 'rgba(255,255,255,0.8)',
      fontSize: '20px',
      cursor: 'pointer',
      padding: '4px 8px'
    },
    messagesContainer: {
      flex: 1,
      overflowY: 'auto',
      padding: '16px',
      backgroundColor: '#f9fafb',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px'
    },
    welcomeContainer: {
      textAlign: 'center',
      padding: '32px 0'
    },
    welcomeEmoji: {
      fontSize: '40px',
      marginBottom: '8px'
    },
    welcomeTitle: {
      fontWeight: 500,
      color: '#555',
      margin: '0 0 4px 0',
      fontSize: '16px'
    },
    welcomeSubtext: {
      color: '#888',
      fontSize: '14px',
      margin: 0
    },
    suggestionsContainer: {
      marginTop: '16px',
      display: 'flex',
      flexWrap: 'wrap',
      gap: '8px',
      justifyContent: 'center'
    },
    suggestionChip: {
      padding: '6px 16px',
      backgroundColor: '#ffffff',
      border: '1px solid #e5e7eb',
      borderRadius: '9999px',
      fontSize: '14px',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      color: '#555'
    },
    messageWrapper: (role) => ({
      display: 'flex',
      justifyContent: role === 'USER' ? 'flex-end' : 'flex-start'
    }),
    messageBubble: (role) => ({
      maxWidth: '80%',
      borderRadius: '16px',
      padding: '10px 16px',
      backgroundColor: role === 'USER' ? '#1a1a2e' : '#ffffff',
      color: role === 'USER' ? '#ffffff' : '#1a1a2e',
      boxShadow: role === 'USER' ? 'none' : '0 1px 3px rgba(0,0,0,0.08)',
      border: role === 'USER' ? 'none' : '1px solid #e5e7eb'
    }),
    messageText: {
      whiteSpace: 'pre-wrap',
      fontSize: '14px',
      margin: 0
    },
    messageTime: (role) => ({
      fontSize: '10px',
      marginTop: '4px',
      display: 'block',
      color: role === 'USER' ? 'rgba(255,255,255,0.7)' : '#888'
    }),
    loadingContainer: {
      display: 'flex',
      justifyContent: 'flex-start'
    },
    loadingBubble: {
      backgroundColor: '#ffffff',
      border: '1px solid #e5e7eb',
      borderRadius: '16px',
      padding: '10px 16px',
      display: 'flex',
      gap: '4px'
    },
    loadingDot: (delay) => ({
      width: '8px',
      height: '8px',
      backgroundColor: '#9ca3af',
      borderRadius: '50%',
      animation: 'bounce 1.4s infinite ease-in-out',
      animationDelay: delay
    }),
    inputContainer: {
      padding: '16px',
      borderTop: '1px solid #e5e7eb',
      backgroundColor: '#ffffff'
    },
    inputWrapper: {
      display: 'flex',
      gap: '8px'
    },
    inputField: {
      flex: 1,
      padding: '8px 16px',
      border: '1px solid #e5e7eb',
      borderRadius: '12px',
      fontSize: '14px',
      outline: 'none',
      transition: 'all 0.2s ease'
    },
    sendButton: {
      padding: '8px 16px',
      backgroundColor: '#1a1a2e',
      color: '#ffffff',
      border: 'none',
      borderRadius: '12px',
      fontSize: '16px',
      cursor: 'pointer',
      transition: 'all 0.2s ease'
    },
    sendButtonDisabled: {
      opacity: 0.5,
      cursor: 'not-allowed'
    },
    loginPrompt: {
      fontSize: '12px',
      color: '#888',
      marginTop: '8px',
      textAlign: 'center'
    },
    loginLink: {
      color: '#1a1a2e',
      fontWeight: 600,
      textDecoration: 'none'
    }
  }

  useEffect(() => {
    if (isOpen && isAuthenticated) {
      loadSuggestions()
    }
  }, [isOpen, isAuthenticated])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const loadSuggestions = async () => {
    try {
      const response = await chatbotAPI.getSuggestions()
      setSuggestions(response.data.suggestions || [])
    } catch (error) {
      console.error('Error loading suggestions:', error)
    }
  }

  const sendMessage = async (message) => {
    if (!message.trim()) return
    if (!isAuthenticated) {
      toast.info('Please login to use the chatbot')
      return
    }

    const userMessage = {
      id: Date.now(),
      role: 'USER',
      content: message,
      created_at: new Date().toISOString()
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const response = await chatbotAPI.sendMessage({
        message: message,
        conversation_id: conversationId || null
      })

      console.log('Chatbot response:', response.data)

      const assistantMessage = {
        id: response.data.message?.id || Date.now() + 1,
        role: 'ASSISTANT',
        content: response.data.message?.content || 'I received your message. How can I help you?',
        metadata: response.data.message?.metadata || {},
        created_at: response.data.message?.created_at || new Date().toISOString()
      }

      setMessages(prev => [...prev, assistantMessage])
      
      if (response.data.conversation_id) {
        setConversationId(response.data.conversation_id)
      }

      if (response.data.action_result) {
        if (response.data.action_result.success) {
          toast.success(response.data.action_result.message)
        }
      }

    } catch (error) {
      console.error('Error sending message:', error)
      const errorMessage = error.response?.data?.error || 'Failed to get response'
      toast.error(errorMessage)
      
      const errorAssistantMessage = {
        id: Date.now() + 1,
        role: 'ASSISTANT',
        content: "I'm sorry, I encountered an error. Please try again or contact support.",
        metadata: { error: true },
        created_at: new Date().toISOString()
      }
      setMessages(prev => [...prev, errorAssistantMessage])
    } finally {
      setLoading(false)
    }
  }

  const handleSuggestionClick = (suggestion) => {
    sendMessage(suggestion)
  }

  const formatTime = (timestamp) => {
    try {
      return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } catch {
      return ''
    }
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={styles.chatButton}
        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
      >
        {isOpen ? '✕' : '💬'}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.3 }}
            style={styles.chatWindow}
          >
            <div style={styles.header}>
              <div style={styles.headerIcon}>✨</div>
              <div style={styles.headerContent}>
                <h3 style={styles.headerTitle}>Beauty Assistant</h3>
                <p style={styles.headerStatus}>Online • Ready to help</p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                style={styles.headerClose}
              >
                ✕
              </button>
            </div>

            <div style={styles.messagesContainer}>
              {messages.length === 0 ? (
                <div style={styles.welcomeContainer}>
                  <div style={styles.welcomeEmoji}>💅</div>
                  <p style={styles.welcomeTitle}>Hello! I'm your Beauty Assistant</p>
                  <p style={styles.welcomeSubtext}>How can I help you today?</p>
                  
                  <div style={styles.suggestionsContainer}>
                    {suggestions.slice(0, 6).map((suggestion, index) => (
                      <button
                        key={index}
                        onClick={() => handleSuggestionClick(suggestion)}
                        style={styles.suggestionChip}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = '#1a1a2e'
                          e.currentTarget.style.color = '#1a1a2e'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = '#e5e7eb'
                          e.currentTarget.style.color = '#555'
                        }}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((msg, index) => (
                  <div key={index} style={styles.messageWrapper(msg.role)}>
                    <div style={styles.messageBubble(msg.role)}>
                      <p style={styles.messageText}>{msg.content}</p>
                      {msg.created_at && (
                        <span style={styles.messageTime(msg.role)}>
                          {formatTime(msg.created_at)}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
              {loading && (
                <div style={styles.loadingContainer}>
                  <div style={styles.loadingBubble}>
                    <span style={styles.loadingDot('0ms')}>•</span>
                    <span style={styles.loadingDot('150ms')}>•</span>
                    <span style={styles.loadingDot('300ms')}>•</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div style={styles.inputContainer}>
              <div style={styles.inputWrapper}>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage(input)}
                  placeholder="Ask anything..."
                  style={styles.inputField}
                  disabled={!isAuthenticated}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = '#1a1a2e'
                    e.currentTarget.style.boxShadow = '0 0 0 3px rgba(26,26,46,0.1)'
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = '#e5e7eb'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                />
                <button
                  onClick={() => sendMessage(input)}
                  disabled={!input.trim() || loading || !isAuthenticated}
                  style={{
                    ...styles.sendButton,
                    ...((!input.trim() || loading || !isAuthenticated) ? styles.sendButtonDisabled : {})
                  }}
                  onMouseEnter={(e) => {
                    if (input.trim() && !loading && isAuthenticated) {
                      e.currentTarget.style.backgroundColor = '#2a2a4e'
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#1a1a2e'
                  }}
                >
                  ➤
                </button>
              </div>
              {!isAuthenticated && (
                <p style={styles.loginPrompt}>
                  Please <a href="/login" style={styles.loginLink}>login</a> to chat with the assistant
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>
        {`
          @keyframes bounce {
            0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
            40% { transform: scale(1); opacity: 1; }
          }
        `}
      </style>
    </>
  )
}

export default Chatbot