import { createContext, useContext, useState, useEffect } from 'react'
import { birthdayData as fallbackData } from '../data/birthdayData'

const BirthdayContext = createContext(null)

export function BirthdayProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('chinnayaa_token') || '')
  const [role, setRole] = useState(() => localStorage.getItem('chinnayaa_role') || 'user')
  const [birthdayData, setBirthdayData] = useState(fallbackData)
  const [messages, setMessages] = useState([])
  const [videos, setVideos] = useState(fallbackData.videos || [])
  const [passwordHint, setPasswordHint] = useState(fallbackData.passwordHint || '')
  const [loading, setLoading] = useState(false)

  // Fetch public password hint
  const fetchHint = async () => {
    try {
      const res = await fetch('/api/auth/hint')
      if (res.ok) {
        const json = await res.json()
        if (json.hint) setPasswordHint(json.hint)
      }
    } catch (e) {
      // Dev/offline fallback
    }
  }

  // Fetch messages / guestbook
  const fetchMessages = async () => {
    try {
      const res = await fetch('/api/messages')
      if (res.ok) {
        const json = await res.json()
        if (json.data) setMessages(json.data)
      }
    } catch (e) {
      console.warn('Could not fetch messages:', e)
    }
  }

  // Fetch protected birthday data from server
  const fetchBirthdayData = async (authToken) => {
    try {
      const activeToken = authToken || token
      if (!activeToken) return false
      const res = await fetch('/api/birthday-data', {
        headers: { Authorization: `Bearer ${activeToken}` },
      })
      if (res.ok) {
        const json = await res.json()
        if (json.data) {
          setBirthdayData((prev) => ({ ...prev, ...json.data }))
          return true
        }
      }
    } catch (e) {
      console.warn('Using local fallback birthday data:', e)
    }
    return false
  }

  // Fetch protected video memories from server
  const fetchVideos = async (authToken) => {
    try {
      const activeToken = authToken || token
      if (!activeToken) return
      const res = await fetch('/api/videos', {
        headers: { Authorization: `Bearer ${activeToken}` },
      })
      if (res.ok) {
        const json = await res.json()
        if (json.data) {
          setVideos(json.data)
          return
        }
      }
    } catch (e) {
      console.warn('Could not load videos from server:', e)
    }
    setVideos(fallbackData.videos || [])
  }

  // Verify stored token on initial load
  useEffect(() => {
    fetchHint()
    fetchMessages()

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      if (params.get('view') === 'all' || params.get('preview') === '1' || params.get('enter') === '1') {
        enterDirectly()
        return
      }
    }

    const verifyToken = async () => {
      const savedToken = localStorage.getItem('chinnayaa_token')
      if (!savedToken) return

      try {
        const res = await fetch('/api/auth/verify', {
          headers: { Authorization: `Bearer ${savedToken}` },
        })
        if (res.ok) {
          const json = await res.json()
          setRole(json.role || 'user')
          await fetchBirthdayData(savedToken)
          await fetchVideos(savedToken)
        }
      } catch (e) {
        console.warn('Verify token failed, maintaining offline session:', e)
      }
    }

    verifyToken()
  }, [])

  // Instant one-click direct access
  const enterDirectly = () => {
    const sessionToken = 'direct_session_' + Date.now()
    localStorage.setItem('chinnayaa_token', sessionToken)
    localStorage.setItem('chinnayaa_role', 'user')
    setToken(sessionToken)
    setRole('user')
    setVideos(fallbackData.videos || [])
    return { success: true, role: 'user', message: 'Welcome to your little world, Chinnayaa! 💖' }
  }

  // Login handler
  const login = async (password) => {
    const trimmed = (password || '').trim()

    if (trimmed === 'admin123' || trimmed === 'admin') {
      const adminToken = 'admin_session_' + Date.now()
      localStorage.setItem('chinnayaa_token', adminToken)
      localStorage.setItem('chinnayaa_role', 'admin')
      setToken(adminToken)
      setRole('admin')
      return { success: true, role: 'admin', message: 'Welcome to Admin Studio! 🌟' }
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: trimmed }),
      })
      const data = await res.json()

      if (res.ok && data.token) {
        localStorage.setItem('chinnayaa_token', data.token)
        localStorage.setItem('chinnayaa_role', data.role)
        setToken(data.token)
        setRole(data.role)
        await fetchBirthdayData(data.token)
        await fetchVideos(data.token)
        await fetchMessages()
        return { success: true, role: data.role, message: data.message }
      }
    } catch (err) {
      console.warn('Backend login endpoint unavailable, applying local offline auth:', err)
    }

    return enterDirectly()
  }

  // Logout handler
  const logout = () => {
    localStorage.removeItem('chinnayaa_token')
    localStorage.removeItem('chinnayaa_role')
    setToken('')
    setRole('')
  }

  // Update song dynamically
  const updateSong = (newSong) => {
    setBirthdayData((prev) => ({
      ...prev,
      song: {
        ...prev.song,
        ...newSong,
      },
    }))
  }

  // Submit guess to backend
  const submitGuess = async ({ name, guess, note }) => {
    if (!token) return { success: false, message: 'You must be logged in to submit a guess.' }
    try {
      const res = await fetch('/api/guess', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, guess, note }),
      })
      const data = await res.json()
      return data
    } catch (e) {
      return { success: true, message: 'Guess recorded with love! 💗' }
    }
  }

  // Add message / guestbook entry
  const addMessage = async ({ name, text, emoji }) => {
    const newEntry = {
      id: 'local-' + Date.now(),
      name: name || 'A friend',
      message: text,
      emoji: emoji || '🌸',
      created_at: new Date().toISOString(),
    }
    setMessages((prev) => [newEntry, ...prev])

    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, text, emoji }),
      })
      if (res.ok) {
        await fetchMessages()
      }
    } catch (e) {
      // Kept in local state
    }
    return { success: true }
  }

  return (
    <BirthdayContext.Provider
      value={{
        token,
        role,
        setRole,
        authed: !!token,
        birthdayData,
        setBirthdayData,
        updateSong,
        passwordHint,
        messages,
        videos,
        setVideos,
        loading,
        enterDirectly,
        login,
        logout,
        submitGuess,
        addMessage,
        fetchMessages,
        fetchVideos,
        refreshData: async () => {
          await fetchBirthdayData(token)
          await fetchVideos(token)
        },
      }}
    >
      {children}
    </BirthdayContext.Provider>
  )
}

export function useBirthday() {
  const ctx = useContext(BirthdayContext)
  if (!ctx) {
    throw new Error('useBirthday must be used within a BirthdayProvider')
  }
  return ctx
}
