import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Sparkles, Film, Heart, Clock, Calendar } from 'lucide-react'
import { useBirthday } from '../context/BirthdayContext'
import CustomVideoPlayer from './CustomVideoPlayer'

const defaultThumbSvg = (title, duration) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="340" viewBox="0 0 600 340">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fcddec"/>
          <stop offset="50%" stop-color="#eed8fc"/>
          <stop offset="100%" stop-color="#ffeef3"/>
        </linearGradient>
      </defs>
      <rect width="600" height="340" fill="url(#grad)" rx="16"/>
      <circle cx="300" cy="150" r="44" fill="#ffffff" fill-opacity="0.8"/>
      <polygon points="292,132 316,150 292,168" fill="#f06292"/>
      <text x="300" y="225" font-size="22" font-family="Georgia, serif" font-weight="bold" text-anchor="middle" fill="#8a5a8a">
        ${title ? title.slice(0, 30) : 'Video Memory'}
      </text>
      <text x="300" y="255" font-size="14" font-family="sans-serif" text-anchor="middle" fill="#aa7cae">
        Click to play memory 🎬
      </text>
    </svg>`
  )

export default function VideoSection() {
  const { videos } = useBirthday()
  const [activeVideo, setActiveVideo] = useState(null)

  // Find featured video, otherwise use first video
  const featured = videos.find((v) => v.is_featured) || videos[0]
  const otherVideos = videos.filter((v) => v.id !== featured?.id)

  return (
    <section id="videos" className="px-4 py-20 max-w-6xl mx-auto relative overflow-hidden">
      {/* Decorative Sparkles & Hearts */}
      <div className="absolute top-10 left-1/4 text-rose/30 text-3xl animate-pulse pointer-events-none">
        ✨
      </div>
      <div className="absolute top-1/2 right-8 text-rose/20 text-4xl animate-bounce pointer-events-none">
        💗
      </div>

      {/* Section Header */}
      <div className="text-center max-w-2xl mx-auto mb-14">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/70 border border-rose/30 shadow-sm text-xs font-semibold text-rose uppercase tracking-wider mb-4">
          <Film size={14} /> Motion & Memories
        </div>
        <h2 className="font-serif text-3xl md:text-5xl font-bold tracking-tight glow">
          Some Moments Deserve to Be Remembered Forever... 🎬
        </h2>
        <p className="mt-4 text-gray-600 text-base md:text-lg leading-relaxed">
          Every little moment has a story, and some memories deserve to stay a little longer.
        </p>
      </div>

      {/* 1. FEATURED BIRTHDAY VIDEO SECTION */}
      {featured && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mb-16"
        >
          <div className="text-center mb-6">
            <span className="text-xs uppercase font-bold tracking-widest text-rose bg-rose/10 px-3 py-1 rounded-full border border-rose/20 inline-flex items-center gap-1.5">
              <Sparkles size={12} /> Special Highlight
            </span>
            <h3 className="font-serif text-3xl md:text-4xl font-bold mt-2 text-gray-800">
              A Little Something Special for You 💗
            </h3>
            <p className="text-sm opacity-75 mt-1">Our featured birthday video reel</p>
          </div>

          <div
            onClick={() => setActiveVideo(featured)}
            className="group relative max-w-4xl mx-auto rounded-3xl overflow-hidden glass shadow-2xl border-2 border-rose/40 hover:border-rose transition-all duration-500 cursor-pointer p-3 sm:p-4 bg-gradient-to-br from-white/90 via-white/70 to-pink-50/80"
          >
            {/* Cinematic Video Card Frame */}
            <div className="relative aspect-video rounded-2xl overflow-hidden bg-black/80 shadow-inner">
              <img
                src={featured.thumbnail_url || defaultThumbSvg(featured.title, featured.duration)}
                alt={featured.title}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.onerror = null
                  e.currentTarget.src = defaultThumbSvg(featured.title, featured.duration)
                }}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90 group-hover:opacity-100"
              />

              {/* Gradient Scrim */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

              {/* Big Luxury Play Button Overlay */}
              <div className="absolute inset-0 grid place-items-center">
                <motion.div
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-rose/90 text-white shadow-2xl grid place-items-center ring-4 ring-white/50 backdrop-blur-md group-hover:bg-rose transition"
                >
                  <Play size={40} className="ml-1 fill-white" />
                </motion.div>
              </div>

              {/* Top Badges */}
              <div className="absolute top-4 left-4 flex gap-2">
                <span className="px-3 py-1 rounded-full bg-black/60 text-white text-xs font-semibold backdrop-blur-md border border-white/20 flex items-center gap-1">
                  🌟 Featured Reel
                </span>
                {featured.duration && (
                  <span className="px-2.5 py-1 rounded-full bg-black/60 text-white text-xs font-mono font-medium backdrop-blur-md border border-white/20 flex items-center gap-1">
                    <Clock size={11} /> {featured.duration}
                  </span>
                )}
              </div>

              {/* Bottom Video Info */}
              <div className="absolute bottom-4 inset-x-4 text-white">
                <h4 className="font-serif text-xl sm:text-2xl md:text-3xl font-bold drop-shadow-md">
                  {featured.title}
                </h4>
                {featured.caption && (
                  <p className="mt-1 text-xs sm:text-sm text-white/90 line-clamp-2 max-w-2xl font-serif italic drop-shadow">
                    "{featured.caption}"
                  </p>
                )}
              </div>
            </div>

            {/* Bottom Card Bar */}
            <div className="mt-4 px-2 py-1 flex items-center justify-between text-xs text-gray-500 font-medium">
              <span className="flex items-center gap-1 text-rose font-semibold">
                <Heart size={14} className="fill-rose" /> Dedicated to Chinnayaa
              </span>
              <span className="underline opacity-70 group-hover:opacity-100">
                Click to watch in cinematic theater ✨
              </span>
            </div>
          </div>
        </motion.div>
      )}

      {/* 2. VIDEO MEMORIES GALLERY GRID */}
      {otherVideos.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-8 border-b border-rose/20 pb-3">
            <div>
              <h3 className="font-serif text-2xl font-bold text-gray-800">
                Moments Worth Keeping 🌸
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Every smile, every laugh, captured in motion
              </p>
            </div>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/70 text-rose border border-rose/20">
              {otherVideos.length} Memories
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {otherVideos.map((video, idx) => (
              <motion.div
                key={video.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                whileHover={{ y: -6, transition: { duration: 0.2 } }}
                onClick={() => setActiveVideo(video)}
                className="glass !rounded-2xl overflow-hidden shadow-lg border border-rose/25 hover:border-rose/60 transition-all duration-300 cursor-pointer flex flex-col group bg-white/70"
              >
                {/* Thumbnail Container */}
                <div className="relative aspect-video bg-black/60 overflow-hidden">
                  <img
                    src={video.thumbnail_url || defaultThumbSvg(video.title, video.duration)}
                    alt={video.title}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null
                      e.currentTarget.src = defaultThumbSvg(video.title, video.duration)
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  {/* Play Overlay */}
                  <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition grid place-items-center">
                    <div className="w-12 h-12 rounded-full bg-white/90 text-rose group-hover:bg-rose group-hover:text-white shadow-xl grid place-items-center group-hover:scale-110 transition ring-2 ring-white/50 backdrop-blur-sm">
                      <Play size={20} className="ml-0.5 fill-current" />
                    </div>
                  </div>

                  {/* Duration Badge */}
                  {video.duration && (
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/70 text-white text-[11px] font-mono backdrop-blur-sm">
                      {video.duration}
                    </span>
                  )}

                  {/* Date Tag */}
                  {video.video_date && (
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/60 text-white text-[10px] font-medium backdrop-blur-sm flex items-center gap-1">
                      <Calendar size={10} /> {video.video_date}
                    </span>
                  )}
                </div>

                {/* Card Content */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="font-serif font-bold text-lg text-gray-800 group-hover:text-rose transition line-clamp-1">
                      {video.title}
                    </h4>
                    {video.caption && (
                      <p className="mt-1 text-xs text-gray-600 line-clamp-2 leading-relaxed">
                        {video.caption}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 pt-2 border-t border-lav/40 flex items-center justify-between text-[11px] text-gray-500">
                    <span className="font-medium text-rose flex items-center gap-1">
                      <Film size={12} /> Watch memory
                    </span>
                    <span className="opacity-60">MP4 / WebM</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Interactive Video Player Modal */}
      {activeVideo && (
        <CustomVideoPlayer video={activeVideo} onClose={() => setActiveVideo(null)} />
      )}
    </section>
  )
}

