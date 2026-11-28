import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, ExternalLink, Heart, Copy, Check, BookOpen } from 'lucide-react'
import { useBirthday } from '../context/BirthdayContext'

const SPOTIFY_PLAYLIST_URL = 'https://open.spotify.com/playlist/7fNQG9vFk80s2tYF8v9o9u?si=4TS5Rjs3RY-ZkKTD4L2y9g'
const SPOTIFY_EMBED_URL = 'https://open.spotify.com/embed/playlist/7fNQG9vFk80s2tYF8v9o9u?utm_source=generator&theme=0'

export default function MusicPlayer() {
  const { birthdayData: d } = useBirthday()
  const [copied, setCopied] = useState(false)
  const [showLyricsModal, setShowLyricsModal] = useState(false)

  const handleCopy = () => {
    navigator.clipboard?.writeText(SPOTIFY_PLAYLIST_URL)
    setCopied(true)
    setTimeout(() => setCopied(false), 2400)
  }

  return (
    <section id="song" className="px-3 sm:px-4 py-14 sm:py-24 max-w-3xl mx-auto text-center relative overflow-hidden">
      {/* Decorative Floating Musical Elements */}
      <span className="float-note-1 absolute top-12 left-4 sm:left-8 text-emerald-500/40 text-xl sm:text-2xl select-none pointer-events-none">♪</span>
      <span className="float-note-2 absolute top-28 right-4 sm:right-10 text-pink-400/40 text-2xl sm:text-3xl select-none pointer-events-none">♫</span>
      <span className="float-note-3 absolute bottom-24 left-6 sm:left-12 text-rose/30 text-xl sm:text-2xl select-none pointer-events-none">✨</span>
      <span className="float-note-4 absolute bottom-16 right-4 sm:right-8 text-emerald-500/40 text-xl sm:text-2xl select-none pointer-events-none">💚</span>

      {/* Section Header */}
      <div className="mb-8 sm:mb-10 relative z-10">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/80 border border-emerald-300/60 shadow-sm text-[11px] sm:text-xs font-semibold text-emerald-700 uppercase tracking-widest mb-2.5 backdrop-blur-md">
          <Sparkles size={12} className="text-emerald-500 fill-emerald-400" /> Created For You on Spotify 🎧
        </div>
        <h2 className="font-serif text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight text-gray-800 glow px-2">
          A Playlist Made Just For You, Chinnayaa 💚🎶
        </h2>
        <p className="mt-2.5 sm:mt-3 text-gray-600 text-xs sm:text-base max-w-lg mx-auto font-serif leading-relaxed px-3">
          I created this personal Spotify playlist filled with all the songs that remind me of you, our talks, and the love I carry for you every day.
        </p>
      </div>

      {/* Main Spotify Card Frame */}
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="glass p-4 sm:p-8 rounded-2xl sm:rounded-3xl relative overflow-hidden shadow-2xl border-2 border-emerald-200/80 bg-gradient-to-b from-white/95 via-[#f9fffb]/90 to-[#f2fbf6]/90 backdrop-blur-xl"
      >
        {/* Soft Background Radial Aura */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 sm:w-96 h-80 sm:h-96 bg-gradient-to-b from-emerald-200/30 via-pink-100/20 to-transparent rounded-full blur-3xl pointer-events-none" />

        {/* PERSONAL DEDICATION NOTE FROM HER TO CHINNAYAA */}
        <div className="mb-5 sm:mb-6 p-4 sm:p-6 rounded-xl sm:rounded-2xl bg-gradient-to-br from-pink-50/90 via-white to-emerald-50/70 border border-pink-200/80 text-left relative shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-rose flex items-center gap-1.5">
              <Heart size={13} className="fill-rose text-rose" /> For My Favourite Person
            </span>
            <span className="text-[11px] sm:text-xs font-medium text-emerald-700 bg-emerald-100/70 px-2.5 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
              <span>Spotify Playlist</span> 💚
            </span>
          </div>

          <p className="font-serif text-sm sm:text-lg text-gray-800 leading-relaxed italic">
            "I created this special playlist thinking only of you. Whenever you are traveling, busy in office, or having a quiet moment, plug in your earphones and remember: every little melody here is me reminding you how much you mean to me. Happy Birthday, my Chinnayaa! ❤️"
          </p>

          <p className="mt-2.5 sm:mt-3 text-right font-hand text-base sm:text-lg text-rose font-bold">
            — With endless love, Your Girl ❤️
          </p>
        </div>

        {/* EMBEDDED SPOTIFY INTERACTIVE PLAYLIST IFRAME */}
        <div className="relative rounded-xl sm:rounded-2xl overflow-hidden shadow-xl border border-emerald-300/70 bg-black/5">
          <iframe
            style={{ borderRadius: '16px' }}
            src={SPOTIFY_EMBED_URL}
            width="100%"
            height="352"
            frameBorder="0"
            allowFullScreen=""
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
            title="Spotify Playlist for Chinnayaa"
            className="w-full"
          />
        </div>

        {/* QUICK ACTION BUTTONS (Touch-Friendly Full Width on Phone) */}
        <div className="mt-5 sm:mt-6 pt-4 sm:pt-5 border-t border-emerald-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 sm:gap-3">
          <a
            href={SPOTIFY_PLAYLIST_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="py-3 px-5 sm:px-6 rounded-full bg-[#1DB954] hover:bg-[#1aa34a] text-white font-bold text-xs sm:text-base shadow-lg hover:shadow-emerald-300/60 hover:scale-102 active:scale-98 transition flex items-center justify-center gap-2"
          >
            <ExternalLink size={15} /> Open in Spotify App 💚
          </a>

          <button
            onClick={handleCopy}
            className="py-2.5 sm:py-3 px-4 sm:px-5 rounded-full bg-white hover:bg-emerald-50 text-gray-700 font-semibold text-xs sm:text-sm shadow border border-emerald-200 hover:scale-102 active:scale-98 transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {copied ? (
              <>
                <Check size={15} className="text-emerald-600" /> Copied Link! 💖
              </>
            ) : (
              <>
                <Copy size={15} /> Copy Playlist Link 🔗
              </>
            )}
          </button>

          <button
            onClick={() => setShowLyricsModal(!showLyricsModal)}
            className="py-2.5 sm:py-3 px-4 rounded-full bg-pink-50 hover:bg-pink-100/80 text-rose font-semibold text-xs sm:text-sm border border-pink-200 transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <BookOpen size={14} /> Yedurangula Vaana Lyrics 📜
          </button>
        </div>

        {/* TELUGU DEDICATION LYRICS ACCORDION */}
        <AnimatePresence>
          {showLyricsModal && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-5 pt-3 border-t border-pink-100 text-left overflow-hidden"
            >
              <div className="p-4 sm:p-5 rounded-xl sm:rounded-2xl bg-gradient-to-br from-pink-50/90 via-white to-purple-50/70 border border-pink-200/80 shadow-md">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-rose">
                    18 Pages • Yedurangula Vaana (Female Version)
                  </span>
                  <Sparkles size={13} className="text-yellow-500 fill-yellow-400" />
                </div>

                <p className="font-serif text-sm sm:text-base text-gray-800 font-bold whitespace-pre-line leading-relaxed">
                  {`ఏడు రంగుల వాన రెండు కళ్లల్లోన...
కారణం ఎవరంటే అక్షరాల నువ్వే!
ఇన్నినాళ్లుగా ఉన్నా ఇప్పుడే పుడుతున్నా...
కారణం ఎవరంటే ఖచ్చితంగా నువ్వే!
పెదవికి నవ్వుకి పరిచయం నీ వల్లే... ❤️`}
                </p>

                <div className="my-2.5 h-px bg-pink-200/60" />

                <p className="font-sans text-[11px] sm:text-xs text-gray-600 italic">
                  "The rainbow rain in my eyes, the reason is literally you. I existed for so long, but I feel truly born only now... the reason is definitely you. My smile and my lips were introduced to each other only because of you."
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  )
}
