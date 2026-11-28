import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ChevronLeft, ChevronRight, Heart, Camera } from 'lucide-react'
import { useBirthday } from '../context/BirthdayContext'

const ph = (n) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500"><rect width="400" height="500" fill="#f3e4ff"/><text x="200" y="230" font-size="64" text-anchor="middle">💗</text><text x="200" y="290" font-size="20" text-anchor="middle" fill="#8a5a8a" font-family="sans-serif">Memory ${n}</text></svg>`
  )

const Img = ({ p, i, style, className, ...r }) => {
  const src = p.src || p.image_url || `/images/photo${i + 1}.jpg`
  const alt = p.title || p.caption || `Memory ${i + 1}`
  const objPos = p.objectPosition || (i === 4 ? 'top center' : 'center')
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      style={{ objectPosition: objPos, ...style }}
      className={className}
      onError={(e) => {
        e.currentTarget.onerror = null
        e.currentTarget.src = ph(i + 1)
      }}
      {...r}
    />
  )
}

export default function PhotoGallery() {
  const { birthdayData: d } = useBirthday()
  const photos = d.photos || []
  const [open, setOpen] = useState(null)
  const n = photos.length
  const go = (s) => setOpen((o) => (o + s + n) % n)

  useEffect(() => {
    if (open === null) return
    const k = (e) =>
      e.key === 'Escape'
        ? setOpen(null)
        : e.key === 'ArrowRight'
        ? go(1)
        : e.key === 'ArrowLeft' && go(-1)
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, n])

  return (
    <section id="memories" className="px-3 sm:px-4 py-14 sm:py-20 max-w-6xl mx-auto relative">
      {/* Section Header */}
      <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/70 border border-rose/30 shadow-sm text-[11px] sm:text-xs font-semibold text-rose uppercase tracking-wider mb-3">
          <Camera size={13} /> Scrapbook & Photographs
        </div>
        <h2 className="font-serif text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight glow px-2">
          Our Little Moments, My Favourite Memories ✨
        </h2>
        <p className="mt-2.5 sm:mt-4 text-gray-600 text-xs sm:text-base leading-relaxed px-3">
          Every picture holds a moment, and every moment reminds me how lucky I am to have you.
        </p>
      </div>

      {/* Grid of Polaroid Cards (2 columns on mobile, 3 on tablet, 5 on desktop) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-6">
        {photos.map((p, i) => (
          <motion.div
            key={i}
            onClick={() => setOpen(i)}
            aria-label={'Open photo: ' + (p.title || p.caption)}
            whileHover={{ rotate: 0, scale: 1.04, y: -4 }}
            whileTap={{ scale: 0.97 }}
            style={{ rotate: i % 2 === 0 ? -1.5 : 2 }}
            className="group bg-white p-2 pb-3.5 sm:p-2.5 sm:pb-5 rounded-2xl shadow-md hover:shadow-2xl border border-pink-200/80 hover:border-pink-400 transition-all duration-300 text-left cursor-pointer flex flex-col justify-between"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-pink-50">
              <Img
                p={p}
                i={i}
                className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${
                  i === 4 ? 'object-top' : ''
                }`}
              />
              <div className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 p-1 rounded-full bg-white/80 opacity-0 group-hover:opacity-100 transition shadow-sm">
                <Heart size={12} className="text-rose fill-rose sm:w-3.5 sm:h-3.5" />
              </div>
            </div>
            <div className="mt-2 sm:mt-3 text-center px-1">
              <span className="block font-serif font-bold text-xs sm:text-sm text-gray-800 line-clamp-1">
                {p.title || `Memory #${i + 1}`}
              </span>
              <span className="block mt-0.5 sm:mt-1 font-hand text-[11px] sm:text-sm text-gray-600 line-clamp-3 leading-tight whitespace-pre-line min-h-[2.4rem] sm:min-h-[2.8rem]">
                {p.caption || 'Special moment together ❤️'}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Touch-Friendly Lightbox Modal */}
      <AnimatePresence>
        {open !== null && photos[open] && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Photo viewer"
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md grid place-items-center p-3 sm:p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
          >
            {/* Close Button */}
            <button
              className="absolute top-3 right-3 sm:top-5 sm:right-5 text-white/90 hover:text-white p-2 sm:p-2.5 rounded-full bg-black/50 hover:bg-black/70 border border-white/20 transition cursor-pointer z-50"
              aria-label="Close photo viewer"
              onClick={() => setOpen(null)}
            >
              <X size={22} className="sm:w-6 sm:h-6" />
            </button>

            {/* Navigation Arrows */}
            <button
              className="absolute left-2 sm:left-4 text-white/90 hover:text-white p-2 sm:p-3 rounded-full bg-black/40 hover:bg-black/60 border border-white/10 transition cursor-pointer z-50"
              aria-label="Previous photo"
              onClick={(e) => {
                e.stopPropagation()
                go(-1)
              }}
            >
              <ChevronLeft size={28} className="sm:w-9 sm:h-9" />
            </button>
            <button
              className="absolute right-2 sm:right-4 text-white/90 hover:text-white p-2 sm:p-3 rounded-full bg-black/40 hover:bg-black/60 border border-white/10 transition cursor-pointer z-50"
              aria-label="Next photo"
              onClick={(e) => {
                e.stopPropagation()
                go(1)
              }}
            >
              <ChevronRight size={28} className="sm:w-9 sm:h-9" />
            </button>

            <motion.figure
              key={open}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              onDragEnd={(_, info) => {
                if (info.offset.x < -50) go(1)
                else if (info.offset.x > 50) go(-1)
              }}
              initial={{ opacity: 0, scale: 0.92, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.25 }}
              className="bg-white p-3 sm:p-6 pb-4 sm:pb-6 rounded-2xl sm:rounded-3xl max-w-lg w-full shadow-2xl relative"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="rounded-xl sm:rounded-2xl overflow-hidden bg-black/5 aspect-[4/5] sm:aspect-[4/3] flex items-center justify-center max-h-[60vh] sm:max-h-[68vh]">
                <Img p={photos[open]} i={open} className="w-full h-full object-contain" />
              </div>
              <figcaption className="text-center mt-3 sm:mt-4">
                <h3 className="font-serif text-lg sm:text-2xl font-bold text-gray-800 line-clamp-1">
                  {photos[open].title || `Memory #${open + 1}`}
                </h3>
                <p className="font-hand text-base sm:text-2xl text-rose mt-1 leading-snug whitespace-pre-line">
                  {photos[open].caption}
                </p>
                <div className="mt-2 sm:mt-3 flex items-center justify-center gap-2 text-[11px] sm:text-xs text-gray-400">
                  <span>Photo {open + 1} of {photos.length} • Swipe left/right on mobile</span>
                </div>
              </figcaption>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
