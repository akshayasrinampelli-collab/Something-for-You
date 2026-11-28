import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Mail, Heart, Sparkles, RefreshCw, Eye } from 'lucide-react'
import { useBirthday } from '../context/BirthdayContext'

export default function LetterSection() {
  const { birthdayData: d } = useBirthday()
  const letter = d.letter || ''
  const [open, setOpen] = useState(false)
  const [n, setN] = useState(0)

  useEffect(() => {
    if (!open) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setN(letter.length)
      return
    }
    const t = setInterval(() => {
      setN((x) => {
        if (x >= letter.length) {
          clearInterval(t)
          return x
        }
        return x + 3
      })
    }, 28)
    return () => clearInterval(t)
  }, [open, letter])

  const done = n >= letter.length

  return (
    <section id="letter" className="px-3 sm:px-4 py-14 sm:py-20 max-w-3xl mx-auto text-center relative">
      {/* Section Header */}
      <div className="mb-8 sm:mb-10">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/70 border border-rose/30 shadow-sm text-[11px] sm:text-xs font-semibold text-rose uppercase tracking-wider mb-3">
          <Heart size={13} className="fill-rose" /> From My Heart to Yours
        </div>
        <h2 className="font-serif text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight glow px-2">
          {d.letterTitle || 'A Little Something From My Heart 💗'}
        </h2>
        <p className="mt-2.5 sm:mt-3 text-gray-600 text-xs sm:text-base px-3">
          A few words I have wanted to tell you for a long time.
        </p>
      </div>

      {!open ? (
        <motion.div
          className="glass p-6 sm:p-12 rounded-3xl max-w-md mx-auto shadow-2xl border-2 border-pink-200/80 cursor-pointer"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setOpen(true)}
        >
          <motion.div
            className="w-20 h-20 sm:w-24 sm:h-24 mx-auto rounded-full bg-gradient-to-tr from-pink-400 to-rose-400 text-white grid place-items-center shadow-lg relative"
            animate={{ scale: [1, 1.06, 1] }}
            transition={{ repeat: Infinity, duration: 2.2 }}
          >
            <Mail size={38} className="sm:w-11 sm:h-11" />
            <div className="absolute -bottom-1 -right-1 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-red-600 border-2 border-white grid place-items-center text-xs font-bold text-white shadow">
              ❤️
            </div>
          </motion.div>
          <h3 className="font-serif text-xl sm:text-2xl font-bold mt-5 sm:mt-6 text-gray-800">
            For Chinnayaa 💌
          </h3>
          <p className="text-gray-500 text-xs sm:text-sm mt-1.5 sm:mt-2">
            Click to unseal the envelope and read my letter.
          </p>
          <button
            className="mt-5 sm:mt-6 py-3 px-6 sm:px-8 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white font-bold text-xs sm:text-base shadow-md hover:shadow-lg transition cursor-pointer flex items-center justify-center gap-2 w-full sm:w-auto mx-auto active:scale-95"
            onClick={() => setOpen(true)}
          >
            <Sparkles size={16} /> Open the Envelope 💌
          </button>
        </motion.div>
      ) : (
        <motion.article
          initial={{ opacity: 0, y: 25, rotateX: 15 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 0.8 }}
          className="relative text-left rounded-2xl sm:rounded-3xl p-5 sm:p-12 shadow-2xl border border-rose/30 bg-gradient-to-br from-[#fffdf9] via-[#fff9f9] to-[#fff3f6] overflow-hidden"
          aria-live="polite"
        >
          {/* Decorative Corner Flowers/Hearts */}
          <span className="absolute top-2.5 right-3 text-lg sm:text-3xl select-none opacity-80 pointer-events-none">🌸</span>
          <span className="absolute bottom-2.5 left-3 text-lg sm:text-3xl select-none opacity-80 pointer-events-none">💗</span>

          {/* Letter Content */}
          <div className="font-serif text-sm sm:text-base md:text-lg text-gray-800 leading-relaxed sm:leading-loose whitespace-pre-line min-h-[14rem] px-1 sm:px-2">
            {letter.slice(0, n)}
            {!done && <span className="inline-block w-1.5 h-4 sm:h-5 bg-rose animate-pulse ml-0.5" />}
          </div>

          {/* Bottom Actions */}
          <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-rose/20 flex flex-col sm:flex-row items-center justify-between gap-3">
            {!done ? (
              <button
                className="text-xs sm:text-sm font-semibold text-rose hover:underline flex items-center gap-1 cursor-pointer py-1"
                onClick={() => setN(letter.length)}
              >
                <Eye size={14} /> Read entire letter now
              </button>
            ) : (
              <div className="flex items-center gap-1.5 text-rose text-xs sm:text-sm font-serif font-bold">
                <Heart size={15} className="fill-rose" /> Always yours
              </div>
            )}

            <button
              className="text-xs text-gray-500 hover:text-gray-800 flex items-center gap-1 cursor-pointer sm:ml-auto py-1"
              onClick={() => {
                setN(0)
                setOpen(true)
              }}
            >
              <RefreshCw size={12} /> Read again
            </button>
          </div>
        </motion.article>
      )}
    </section>
  )
}
