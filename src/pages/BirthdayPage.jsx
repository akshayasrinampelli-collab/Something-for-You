import { lazy, Suspense } from 'react'
import { motion } from 'framer-motion'
import AnimatedBackground from '../components/AnimatedBackground'
import Navigation from '../components/Navigation'
import { useBirthday } from '../context/BirthdayContext'
import { Sparkles, Heart } from 'lucide-react'

const PhotoGallery = lazy(() => import('../components/PhotoGallery'))
const VideoSection = lazy(() => import('../components/VideoSection'))
const MusicPlayer = lazy(() => import('../components/MusicPlayer'))
const LetterSection = lazy(() => import('../components/LetterSection'))
const ClueSection = lazy(() => import('../components/ClueSection'))
const GuestbookSection = lazy(() => import('../components/GuestbookSection'))

const confetti = Array.from({ length: 24 }, (_, i) => ({
  i,
  l: (i * 31) % 100,
  c: ['#f06292', '#b388eb', '#d9b46c', '#ffb3c6', '#ff8da1'][i % 5],
  d: 3.5 + (i % 5) * 0.7,
}))

export default function BirthdayPage({ onToggleAdmin }) {
  const { birthdayData: d, videos } = useBirthday()
  const hasVideos = videos && videos.length > 0

  return (
    <AnimatedBackground>
      <Navigation onToggleAdmin={onToggleAdmin} />
      <main className="w-full overflow-x-hidden">
        {/* HERO SECTION */}
        <section id="welcome" className="min-h-[85vh] sm:min-h-[90vh] grid place-items-center text-center px-4 py-12 sm:py-20 relative overflow-hidden">
          {confetti.map((c) => (
            <motion.i
              key={c.i}
              aria-hidden="true"
              className="absolute top-0 w-2 h-3.5 rounded-sm pointer-events-none opacity-80"
              style={{ left: c.l + '%', background: c.c }}
              animate={{ y: ['-5vh', '98vh'], rotate: [0, 720] }}
              transition={{ duration: c.d, repeat: Infinity, ease: 'linear', delay: c.i * 0.12 }}
            />
          ))}

          <div className="relative z-10 max-w-3xl mx-auto w-full">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', damping: 12 }}
              className="text-4xl sm:text-6xl mb-3 sm:mb-4 select-none"
              aria-hidden="true"
            >
              🎈 🎂 🎈
            </motion.div>

            {/* Surprise Tagline / Badge */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/85 border border-rose/30 shadow-sm text-xs sm:text-sm font-semibold text-rose tracking-wider mb-4 backdrop-blur-md"
            >
              <Sparkles size={14} className="text-rose fill-rose" />
              <span>{d.welcomeBadge || '✦ A LITTLE SURPRISE, JUST FOR YOU ✦'}</span>
              <Sparkles size={14} className="text-rose fill-rose" />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9 }}
              className="font-serif font-bold text-3xl sm:text-5xl md:text-7xl glow text-gray-800 tracking-tight leading-snug sm:leading-tight px-2"
            >
              {d.welcomeHeading || `Happy Birthday, ${d.name || 'Chinnayaa'}! ❤️`}
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.25 }}
              className="mt-4 sm:mt-6 max-w-xl mx-auto text-sm sm:text-lg md:text-xl text-gray-700 leading-relaxed font-serif px-3 whitespace-pre-line"
            >
              {d.welcomeMessage || "Some people make the world a little sweeter without even realising it. So, here's a tiny little universe filled with smiles, memories, surprises and a few things that deserve to be said.\n\nToday, it's all yours. ♡"}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 max-w-xs sm:max-w-none mx-auto w-full px-2"
            >
              <a
                href="#memories"
                className="py-3.5 sm:py-4 px-6 sm:px-8 rounded-full bg-gradient-to-r from-pink-500 via-rose-500 to-purple-500 text-white font-bold text-sm sm:text-lg shadow-xl hover:shadow-pink-300/60 hover:scale-105 active:scale-95 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles size={18} /> {d.welcomeButton || 'Open Your Little Surprise ✨'}
              </a>
              {hasVideos && (
                <a
                  href="#videos"
                  className="py-3 sm:py-4 px-5 sm:px-6 rounded-full bg-white/80 hover:bg-white text-gray-700 font-semibold text-sm sm:text-base shadow border border-pink-200/80 hover:scale-105 active:scale-95 transition flex items-center justify-center"
                >
                  Watch Videos 🎬
                </a>
              )}
            </motion.div>
          </div>
        </section>

        {/* SUSPENSE-LOADED RICH CONTENT SECTIONS */}
        <Suspense fallback={<div className="text-center py-16 font-serif text-base sm:text-lg text-rose animate-pulse">Loading little surprises for you… ✨</div>}>
          {/* 1. PHOTO MEMORIES */}
          <PhotoGallery />

          {/* 2. VIDEO MEMORIES (Only rendered when user adds video clips) */}
          {hasVideos && <VideoSection />}

          {/* 3. ROMANTIC SPOTIFY PLAYLIST */}
          <MusicPlayer />

          {/* 4. HEARTFELT LOVE LETTER */}
          <LetterSection />

          {/* 5. PLAYFUL CLUES */}
          <ClueSection />

          {/* 6. GUESTBOOK / WISHES */}
          <GuestbookSection />
        </Suspense>

        {/* FINALE / CLOSING SECTION */}
        <section id="finale" className="min-h-[85vh] sm:min-h-[90vh] grid place-items-center text-center px-4 py-16 sm:py-24 relative overflow-hidden">
          {/* Subtle Floating Stars & Sparkles */}
          <span className="float-note-1 absolute top-12 left-6 sm:left-16 text-yellow-400/40 text-2xl select-none pointer-events-none">✨</span>
          <span className="float-note-2 absolute top-20 right-8 sm:right-20 text-rose/30 text-3xl select-none pointer-events-none">🌟</span>
          <span className="float-note-3 absolute bottom-20 left-8 sm:left-24 text-purple-400/40 text-2xl select-none pointer-events-none">💫</span>
          <span className="float-note-4 absolute bottom-16 right-6 sm:right-16 text-pink-400/40 text-2xl select-none pointer-events-none">♡</span>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9 }}
            className="max-w-3xl mx-auto glass p-6 sm:p-14 rounded-3xl shadow-2xl border-2 border-pink-200/80 w-full relative backdrop-blur-xl bg-gradient-to-b from-white/95 via-[#fffafc]/90 to-[#fff4f8]/90"
          >
            {/* Glowing top badge */}
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/80 border border-rose/30 shadow-sm text-xs font-semibold text-rose uppercase tracking-widest mb-4">
              <Sparkles size={13} className="text-rose fill-rose" />
              <span>For My Favourite Person</span>
              <Sparkles size={13} className="text-rose fill-rose" />
            </div>

            <div className="text-3xl sm:text-4xl mb-2 sm:mb-3 select-none">💖</div>

            <h2 className="font-serif font-bold text-3xl sm:text-5xl text-gray-800 glow leading-snug tracking-tight px-1">
              {d.finalHeading || 'One Last Little Wish for You ♡'}
            </h2>

            {/* Heartfelt Letter Body */}
            <div className="mt-6 sm:mt-8 space-y-4 text-sm sm:text-lg text-gray-700 leading-relaxed font-serif px-1 sm:px-4 text-left sm:text-center whitespace-pre-line">
              {d.finalMessage}
            </div>

            {/* SPECIAL ROMANTIC PROCLAMATION BANNER */}
            <div className="mt-8 sm:mt-10 p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-pink-100/80 via-purple-50/70 to-amber-100/60 border border-pink-300/60 shadow-lg text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-200/20 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-pink-300/20 rounded-full blur-2xl pointer-events-none" />

              <p className="font-serif text-xl sm:text-3xl font-bold text-rose glow tracking-wide">
                {d.finalProclamationHighlight || 'Happy Birthday, My Love ❤️'}
              </p>

              <p className="mt-3 font-serif italic font-bold text-lg sm:text-2xl text-gray-800 tracking-tight flex items-center justify-center gap-2">
                <span>✨</span> {d.finalProclamationStars || 'Today, the stars are celebrating you. ✨'}
              </p>

              <p className="mt-2 text-xs sm:text-base text-gray-600 font-serif italic">
                {d.finalProclamationSub || 'And I hope life keeps finding beautiful ways to make you smile.'}
              </p>
            </div>

            {/* Romantic Closing Script */}
            <p className="mt-7 sm:mt-9 font-hand text-lg sm:text-2xl text-rose font-bold px-2">
              {d.finalClosing || 'Made with a little magic, countless smiles, and more affection than these words could ever hold. ♡'}
            </p>

            {/* Quick Action Navigation */}
            <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row gap-2.5 sm:gap-3 justify-center max-w-sm sm:max-w-none mx-auto w-full">
              <a
                href="#memories"
                className="py-3 px-5 sm:px-6 rounded-full bg-white hover:bg-pink-50 border border-rose/30 text-rose font-semibold text-xs sm:text-sm shadow transition text-center active:scale-95"
              >
                Revisit the memories 📸
              </a>
              <a
                href="#letter"
                className="py-3 px-5 sm:px-6 rounded-full bg-white hover:bg-pink-50 border border-rose/30 text-rose font-semibold text-xs sm:text-sm shadow transition text-center active:scale-95"
              >
                Read my letter again 💌
              </a>
              <button
                className="py-3 px-5 sm:px-6 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold text-xs sm:text-sm shadow-md hover:shadow-lg transition cursor-pointer text-center active:scale-95"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              >
                Replay from the start ✨
              </button>
            </div>
          </motion.div>
        </section>
      </main>
    </AnimatedBackground>
  )
}
