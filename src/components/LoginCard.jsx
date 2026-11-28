import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, Mail, Sparkles, Eye, EyeOff, Shield, ArrowRight } from 'lucide-react'
import { useBirthday } from '../context/BirthdayContext'

export default function LoginCard({ onSuccess }) {
  const { login, enterDirectly, passwordHint } = useBirthday()
  const [pw, setPw] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errMsg, setErrMsg] = useState('')
  const [ok, setOk] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleDirectEnter = () => {
    setOk(true)
    enterDirectly()
    setTimeout(() => {
      if (onSuccess) onSuccess({ success: true, role: 'user' })
    }, 800)
  }

  const submit = async (e) => {
    e.preventDefault()
    if (submitting) return
    setSubmitting(true)
    setErrMsg('')

    const res = await login(pw)
    setSubmitting(false)
    if (res.success) {
      setOk(true)
      setTimeout(() => {
        if (onSuccess) onSuccess(res)
      }, 800)
    } else {
      setErrMsg(res.message || "Oops, try again cutie 🥺")
    }
  }

  return (
    <motion.div
      className="glass w-full max-w-lg p-5 sm:p-8 text-center rounded-3xl shadow-2xl border-2 border-white/60 relative overflow-hidden mx-auto"
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.8 }}
    >
      {/* Decorative background glows */}
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-pink-300/40 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-purple-300/40 rounded-full blur-2xl pointer-events-none" />

      {/* Floating Animated Envelope / Heart Icon */}
      <motion.div
        className="mx-auto mb-4 sm:mb-5 w-16 h-16 sm:w-20 sm:h-20 grid place-items-center rounded-full bg-white/80 shadow-md border border-rose/20 relative"
        animate={ok ? { scale: [1, 1.3, 1], rotate: [0, 15, -15, 0] } : { y: [0, -6, 0] }}
        transition={{ repeat: ok ? 0 : Infinity, duration: 2.2, ease: 'easeInOut' }}
      >
        {ok ? (
          <Heart className="text-rose fill-rose w-8 h-8 sm:w-10 sm:h-10" />
        ) : (
          <div className="relative">
            <Mail className="text-rose w-7 h-7 sm:w-9 sm:h-9" />
            <Sparkles className="text-yellow-500 absolute -top-1 -right-2 animate-pulse" size={16} />
          </div>
        )}
      </motion.div>

      {/* Main Headings */}
      <h1 className="font-serif text-2xl sm:text-4xl font-bold tracking-tight text-gray-800 leading-snug">
        A Little Surprise for You, Chinnayaa ❤️
      </h1>
      <p className="mt-2 text-xs sm:text-base text-gray-600 leading-relaxed max-w-md mx-auto px-1">
        Someone who loves you more than words can explain has created something special for you.
      </p>

      {/* 1. PRIMARY ONE-CLICK INSTANT ENTRY BUTTON */}
      <div className="mt-6 sm:mt-8 space-y-3 sm:space-y-4">
        <motion.button
          onClick={handleDirectEnter}
          disabled={ok}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full py-3.5 sm:py-4 px-4 sm:px-6 rounded-2xl bg-gradient-to-r from-pink-500 via-rose-500 to-purple-500 text-white font-bold text-sm sm:text-lg shadow-lg hover:shadow-pink-300/60 transition flex items-center justify-center gap-2 sm:gap-3 cursor-pointer"
        >
          {ok ? (
            <>
              <Heart className="fill-white flex-shrink-0" size={18} /> Welcome to Our World... 💖
            </>
          ) : (
            <>
              <Sparkles className="flex-shrink-0" size={18} /> Open Full Birthday Surprise 💌
            </>
          )}
        </motion.button>

        {/* Subtle Divider */}
        <div className="flex items-center gap-3 my-3 sm:my-4">
          <div className="h-px bg-gray-300/60 flex-1" />
          <span className="text-[11px] sm:text-xs uppercase tracking-wider text-gray-500 font-semibold whitespace-nowrap">
            or enter with password
          </span>
          <div className="h-px bg-gray-300/60 flex-1" />
        </div>

        {/* 2. PASSWORD INPUT FORM */}
        <form onSubmit={submit} className="space-y-3">
          <div className="relative">
            <input
              id="pw"
              type={showPassword ? 'text' : 'password'}
              value={pw}
              onChange={(e) => {
                setPw(e.target.value)
                setErrMsg('')
              }}
              placeholder="Enter secret password"
              autoComplete="off"
              className="w-full rounded-2xl bg-white/90 px-4 sm:px-5 py-3 pr-11 text-center outline-none border border-lav focus:border-rose shadow-sm transition text-gray-800 text-base"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <AnimatePresence>
            {errMsg && (
              <motion.p
                role="alert"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-rose text-xs sm:text-sm font-semibold"
              >
                {errMsg}
              </motion.p>
            )}
          </AnimatePresence>

          <button
            type="submit"
            className="w-full py-3 px-4 rounded-2xl bg-white hover:bg-pink-50 border border-rose/30 text-rose font-semibold text-xs sm:text-base shadow-sm hover:shadow transition flex items-center justify-center gap-2 cursor-pointer active:scale-98"
            disabled={ok || submitting}
          >
            {submitting ? 'Unlocking the magic… ✨' : 'Enter with Password 💖'}
          </button>
        </form>
      </div>

      {/* Helpful Hint */}
      <div className="mt-5 sm:mt-6 pt-3 sm:pt-4 border-t border-gray-200/50 flex flex-col items-center gap-1.5 sm:gap-2">
        <p className="text-xs text-gray-600">
          🔑 Password: <code className="bg-pink-100/80 text-pink-700 px-2 py-0.5 rounded font-mono font-bold text-xs">mylittlesecret</code>
        </p>
        <p className="text-[11px] text-gray-400 max-w-xs">
          (Or just tap the big button above to enter immediately!)
        </p>
      </div>

      {/* Admin Link at the very bottom */}
      <div className="mt-3.5">
        <button
          onClick={() => {
            login('admin123')
          }}
          className="text-[11px] text-gray-400 hover:text-rose flex items-center gap-1 mx-auto transition p-1"
        >
          <Shield size={12} /> Creator Admin Studio
        </button>
      </div>
    </motion.div>
  )
}
