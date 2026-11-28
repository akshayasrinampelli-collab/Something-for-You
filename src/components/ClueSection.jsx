import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Send, CheckCircle2 } from 'lucide-react'
import { useBirthday } from '../context/BirthdayContext'

export default function ClueSection() {
  const { birthdayData: d, submitGuess } = useBirthday()
  const clues = d.clues || []
  const [n, setN] = useState(0)
  const [guesserName, setGuesserName] = useState('Chinnayaa')
  const [guess, setGuess] = useState('')
  const [note, setNote] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')

  const all = n >= clues.length

  const handleGuessSubmit = async (e) => {
    e.preventDefault()
    if (!guess.trim() || submitting) return
    setSubmitting(true)

    const res = await submitGuess({ name: guesserName, guess, note })
    setSubmitting(false)
    if (res.success) {
      setSubmitted(true)
      setStatusMsg(res.message || 'Your guess has been sent secretly! 💌')
    } else {
      setStatusMsg(res.message || 'Could not send guess, please try again.')
    }
  }

  return (
    <section id="clues" className="px-3 sm:px-4 py-12 sm:py-16 max-w-xl mx-auto text-center">
      <h2 className="font-serif text-2xl sm:text-4xl font-bold px-2">Can You Guess Who Made This? ✨</h2>
      <div className="mt-6 sm:mt-8 space-y-2.5 sm:space-y-3" aria-live="polite">
        {clues.slice(0, n).map((c, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0, scale: 0.9, filter: 'blur(6px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            className="glass !rounded-2xl px-4 py-3 sm:px-5 sm:py-4 font-serif text-base sm:text-xl italic text-gray-800"
          >
            {c}
          </motion.p>
        ))}
      </div>

      {!all && (
        <button className="btn mt-6 active:scale-95 text-sm sm:text-base" onClick={() => setN(n + 1)}>
          <Sparkles size={16} /> {n === 0 ? 'Show the first clue' : 'Another clue'}
        </button>
      )}

      {all && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 1 }}
          className="mt-6 sm:mt-8 space-y-6 sm:space-y-8"
        >
          <p className="font-serif text-xl sm:text-2xl leading-snug px-2">{d.clueClosing}</p>

          {/* Interactive Guess Submission Form */}
          <div className="glass !rounded-2xl p-4 sm:p-6 text-left max-w-md mx-auto shadow-xl border border-rose/30">
            <div className="text-center mb-4">
              <span className="text-2xl sm:text-3xl">🤫💌</span>
              <h3 className="font-serif text-xl sm:text-2xl font-bold mt-1.5 sm:mt-2">Send Your Secret Guess</h3>
              <p className="text-xs sm:text-sm opacity-80 mt-1">The creator will secretly receive your answer!</p>
            </div>

            {submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-5 sm:py-6 space-y-2.5 sm:space-y-3"
              >
                <CheckCircle2 className="mx-auto text-rose" size={44} />
                <p className="font-serif text-lg sm:text-xl font-bold">{statusMsg}</p>
                <p className="text-xs sm:text-sm opacity-80">You can also leave another sweet reply below! 🌸</p>
                <button
                  onClick={() => { setSubmitted(false); setGuess(''); setNote('') }}
                  className="mt-2 text-xs sm:text-sm underline opacity-75 hover:opacity-100 p-1"
                >
                  Change or send another guess
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleGuessSubmit} className="space-y-3.5 sm:space-y-4">
                <div>
                  <label htmlFor="guesserName" className="block text-[11px] sm:text-xs font-semibold uppercase tracking-wider mb-1 opacity-75">
                    Your Name
                  </label>
                  <input
                    id="guesserName"
                    type="text"
                    value={guesserName}
                    onChange={(e) => setGuesserName(e.target.value)}
                    placeholder="Chinnayaa"
                    className="w-full rounded-xl bg-white/90 px-4 py-2.5 outline-none border border-lav focus:border-rose text-base"
                  />
                </div>

                <div>
                  <label htmlFor="guessInput" className="block text-[11px] sm:text-xs font-semibold uppercase tracking-wider mb-1 opacity-75">
                    Who do you think made this? *
                  </label>
                  <input
                    id="guessInput"
                    type="text"
                    required
                    value={guess}
                    onChange={(e) => setGuess(e.target.value)}
                    placeholder="e.g. Someone from college... / You ❤️"
                    className="w-full rounded-xl bg-white/90 px-4 py-2.5 outline-none border border-lav focus:border-rose text-base"
                  />
                </div>

                <div>
                  <label htmlFor="noteInput" className="block text-[11px] sm:text-xs font-semibold uppercase tracking-wider mb-1 opacity-75">
                    A little note or reaction (optional)
                  </label>
                  <textarea
                    id="noteInput"
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Write anything you want them to know..."
                    className="w-full rounded-xl bg-white/90 px-4 py-2.5 outline-none border border-lav focus:border-rose text-base resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting || !guess.trim()}
                  className="btn w-full !py-3 flex items-center justify-center gap-2 active:scale-98 text-sm sm:text-base cursor-pointer"
                >
                  <Send size={16} /> {submitting ? 'Sending secretly… ✨' : 'Submit My Guess 💌'}
                </button>
              </form>
            )}
          </div>
        </motion.div>
      )}
    </section>
  )
}
