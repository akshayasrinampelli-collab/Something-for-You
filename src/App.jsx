import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { BirthdayProvider, useBirthday } from './context/BirthdayContext'
import LoginPage from './pages/LoginPage'
import BirthdayPage from './pages/BirthdayPage'
import AdminPage from './pages/AdminPage'

function MainContent() {
  const { authed, role, loading } = useBirthday()
  const [viewAdmin, setViewAdmin] = useState(true)

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-gradient-to-br from-[#ffeef3] to-[#f4e8ff]">
        <motion.div
          animate={{ scale: [1, 1.25, 1] }}
          transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut' }}
          className="text-center"
        >
          <span className="text-6xl block">💗</span>
          <p className="mt-4 font-serif text-lg opacity-80">Opening a little world…</p>
        </motion.div>
      </div>
    )
  }

  if (!authed) {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key="login"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
        >
          <LoginPage />
        </motion.div>
      </AnimatePresence>
    )
  }

  // If Admin logged in and viewing Admin panel
  if (role === 'admin' && viewAdmin) {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key="admin"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          <AdminPage onPreview={() => setViewAdmin(false)} />
        </motion.div>
      </AnimatePresence>
    )
  }

  // Chinnayaa or Admin in preview mode
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key="birthday"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.6 }}
      >
        <BirthdayPage onToggleAdmin={() => setViewAdmin(true)} />
      </motion.div>
    </AnimatePresence>
  )
}

export default function App() {
  return (
    <BirthdayProvider>
      <MainContent />
    </BirthdayProvider>
  )
}
