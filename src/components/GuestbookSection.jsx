import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageCircleHeart, Send, Check } from 'lucide-react'
import { useBirthday } from '../context/BirthdayContext'

const EMOJIS = ['💖', '🌸', '🎂', '✨', '💌', '🥺', '🥂']

export default function GuestbookSection() {
  const { messages, addMessage } = useBirthday()
  const [name, setName] = useState('Chinnayaa')
  const [text, setText] = useState('')
  const [emoji, setEmoji] = useState('💖')
  const [posting, setPosting] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!text.trim() || posting) return
    setPosting(true)

    const res = await addMessage({ name, text, emoji })
    setPosting(false)
    if (res.success) {
      setText('')
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    }
  }

  const formatDate = (iso) => {
    try {
      const d = new Date(iso)
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
    } catch {
      return ''
    }
  }

  return (
    <section id="guestbook" className="px-3 sm:px-4 py-12 sm:py-16 max-w-3xl mx-auto text-center">
      <div className="flex items-center justify-center gap-2 mb-2">
        <MessageCircleHeart className="text-rose" size={28} />
        <h2 className="font-serif text-2xl sm:text-4xl font-bold">Sweet Notes & Replies 💌</h2>
      </div>
      <p className="opacity-80 max-w-lg mx-auto text-xs sm:text-base px-2">
        Leave a note, reply back to the letter, or leave your own wishes in this little corner.
      </p>

      {/* New Message Form */}
      <motion.form
        onSubmit={handleSubmit}
        className="glass mt-6 sm:mt-8 p-4 sm:p-6 text-left max-w-xl mx-auto !rounded-2xl border border-rose/30 shadow-xl"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-3 sm:mb-4">
          <div>
            <label htmlFor="msgName" className="block text-[11px] sm:text-xs font-semibold uppercase tracking-wider mb-1 opacity-75">
              From
            </label>
            <input
              id="msgName"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-xl bg-white/90 px-4 py-2.5 text-base outline-none border border-lav focus:border-rose"
            />
          </div>
          <div>
            <label className="block text-[11px] sm:text-xs font-semibold uppercase tracking-wider mb-1 opacity-75">
              Choose an Emoji
            </label>
            <div className="flex gap-1.5 overflow-x-auto py-1 scrollbar-none">
              {EMOJIS.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setEmoji(e)}
                  className={`w-9 h-9 sm:w-8 sm:h-8 rounded-full text-base grid place-items-center transition flex-shrink-0 cursor-pointer active:scale-95 ${
                    emoji === e ? 'bg-rose/20 ring-2 ring-rose scale-105' : 'bg-white/80 hover:bg-white'
                  }`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mb-3 sm:mb-4">
          <label htmlFor="msgText" className="block text-[11px] sm:text-xs font-semibold uppercase tracking-wider mb-1 opacity-75">
            Your Message *
          </label>
          <textarea
            id="msgText"
            required
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write your heart out..."
            className="w-full rounded-xl bg-white/90 p-3 text-base outline-none border border-lav focus:border-rose resize-none"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <AnimatePresence>
            {success && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="text-xs text-rose font-semibold flex items-center gap-1 justify-center sm:justify-start"
              >
                <Check size={14} /> Message added to the world!
              </motion.span>
            )}
          </AnimatePresence>
          <button
            type="submit"
            disabled={posting || !text.trim()}
            className="btn !py-2.5 !px-6 w-full sm:w-auto sm:ml-auto flex items-center justify-center gap-2 active:scale-98 text-sm sm:text-base cursor-pointer"
          >
            <Send size={15} /> {posting ? 'Sending…' : 'Post Note 🌸'}
          </button>
        </div>
      </motion.form>

      {/* Messages List */}
      <div className="mt-8 sm:mt-10 grid gap-3 sm:gap-4 max-w-xl mx-auto text-left">
        {messages.length === 0 ? (
          <p className="text-center opacity-60 italic py-6 text-sm">No notes yet. Be the first to leave one! ✨</p>
        ) : (
          messages.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass !rounded-2xl p-4 sm:p-5 border border-lav/60 shadow-md relative overflow-hidden"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl sm:text-2xl" aria-hidden="true">{m.emoji || '💖'}</span>
                  <div>
                    <h4 className="font-serif font-bold text-sm sm:text-base text-gray-800">{m.name}</h4>
                    <span className="text-[11px] sm:text-xs opacity-60">{formatDate(m.createdAt)}</span>
                  </div>
                </div>
              </div>
              <p className="mt-2.5 sm:mt-3 text-gray-700 whitespace-pre-wrap leading-relaxed text-xs sm:text-sm md:text-base">
                {m.text}
              </p>
            </motion.div>
          ))
        )}
      </div>
    </section>
  )
}

