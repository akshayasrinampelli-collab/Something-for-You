import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  X,
  Sparkles,
  AlertCircle,
  Film
} from 'lucide-react'

const fmtTime = (s) => {
  if (!isFinite(s) || isNaN(s)) return '0:00'
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  return `${m}:${sec.toString().padStart(2, '0')}`
}

export default function CustomVideoPlayer({ video, onClose }) {
  const videoRef = useRef(null)
  const containerRef = useRef(null)

  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.9)
  const [muted, setMuted] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [error, setError] = useState(false)
  const [showControls, setShowControls] = useState(true)
  const hideControlsTimer = useRef(null)

  // Handle user interaction & keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (document.fullscreenElement) {
          document.exitFullscreen()
        } else {
          onClose()
        }
      } else if (e.code === 'Space') {
        e.preventDefault()
        togglePlay()
      } else if (e.key === 'm' || e.key === 'M') {
        toggleMute()
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [playing, muted, isFullscreen])

  // Reset controls timer
  const handleMouseMove = () => {
    setShowControls(true)
    if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current)
    if (playing) {
      hideControlsTimer.current = setTimeout(() => setShowControls(false), 3000)
    }
  }

  // Play / Pause
  const togglePlay = () => {
    if (!videoRef.current) return
    if (videoRef.current.paused) {
      videoRef.current
        .play()
        .then(() => setPlaying(true))
        .catch((err) => {
          console.warn('Playback blocked or failed:', err)
          setError(true)
        })
    } else {
      videoRef.current.pause()
      setPlaying(false)
    }
  }

  // Seek
  const handleSeek = (e) => {
    if (!videoRef.current) return
    const newTime = parseFloat(e.target.value)
    videoRef.current.currentTime = newTime
    setCurrentTime(newTime)
  }

  // Volume
  const handleVolumeChange = (e) => {
    const val = parseFloat(e.target.value)
    setVolume(val)
    if (videoRef.current) {
      videoRef.current.volume = val
      videoRef.current.muted = val === 0
      setMuted(val === 0)
    }
  }

  const toggleMute = () => {
    if (!videoRef.current) return
    const nextMuted = !muted
    setMuted(nextMuted)
    videoRef.current.muted = nextMuted
  }

  // Fullscreen
  const toggleFullscreen = () => {
    if (!containerRef.current) return
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {})
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {})
    }
  }

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  if (!video) return null

  return (
    <AnimatePresence>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={video.title}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md grid place-items-center p-3 sm:p-6"
        onClick={onClose}
      >
        <motion.div
          ref={containerRef}
          initial={{ scale: 0.92, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.92, y: 20 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          onClick={(e) => e.stopPropagation()}
          onMouseMove={handleMouseMove}
          className="relative w-full max-w-4xl bg-black rounded-3xl overflow-hidden shadow-2xl border border-rose/30 flex flex-col group select-none"
        >
          {/* Top Bar / Header */}
          <div
            className={`absolute top-0 inset-x-0 z-20 p-4 bg-gradient-to-b from-black/80 via-black/40 to-transparent flex items-center justify-between transition-opacity duration-300 ${
              showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            <div className="flex items-center gap-2 text-white">
              <span className="text-xl">🎬</span>
              <div>
                <h3 className="font-serif font-bold text-lg md:text-xl drop-shadow text-white/95">
                  {video.title}
                </h3>
                {video.video_date && (
                  <p className="text-xs text-rose/90 font-medium">{video.video_date}</p>
                )}
              </div>
            </div>

            <button
              onClick={onClose}
              aria-label="Close video player"
              className="p-2 rounded-full bg-white/20 hover:bg-white/40 text-white transition backdrop-blur-sm"
            >
              <X size={20} />
            </button>
          </div>

          {/* Main Video Viewport */}
          <div className="relative w-full aspect-video bg-black/90 grid place-items-center overflow-hidden">
            {error ? (
              <div className="p-8 text-center text-white max-w-md space-y-3">
                <div className="w-16 h-16 rounded-full bg-rose/20 mx-auto grid place-items-center text-3xl">
                  🥺
                </div>
                <h4 className="font-serif text-2xl font-bold text-rose">
                  Video Memory in the Works ✨
                </h4>
                <p className="text-sm opacity-80 leading-relaxed">
                  The video file is not uploaded yet or is preparing. You can easily upload personal
                  MP4 or WebM videos through the Creator Studio!
                </p>
                <div className="text-xs opacity-60 font-mono mt-2 bg-white/10 p-2 rounded-lg">
                  {video.video_url || 'No file attached'}
                </div>
              </div>
            ) : (
              <video
                ref={videoRef}
                src={video.video_url}
                poster={video.thumbnail_url}
                playsInline
                preload="metadata"
                onClick={togglePlay}
                onTimeUpdate={() => {
                  if (videoRef.current) setCurrentTime(videoRef.current.currentTime)
                }}
                onLoadedMetadata={() => {
                  if (videoRef.current) setDuration(videoRef.current.duration)
                }}
                onEnded={() => setPlaying(false)}
                onError={() => setError(true)}
                className="w-full h-full object-contain cursor-pointer"
              />
            )}

            {/* Big Center Play Button (Shown when paused and not in error) */}
            {!playing && !error && (
              <motion.button
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.95 }}
                onClick={togglePlay}
                aria-label="Play video"
                className="absolute z-10 w-20 h-20 rounded-full bg-rose/90 hover:bg-rose text-white shadow-2xl grid place-items-center cursor-pointer transition ring-4 ring-white/30 backdrop-blur-sm"
              >
                <Play size={36} className="ml-1 fill-white" />
              </motion.button>
            )}
          </div>

          {/* Custom Controls Bar */}
          {!error && (
            <div
              className={`absolute bottom-0 inset-x-0 z-20 p-4 bg-gradient-to-t from-black/90 via-black/60 to-transparent flex flex-col gap-2 transition-opacity duration-300 ${
                showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            >
              {/* Progress Slider */}
              <div className="flex items-center gap-2 w-full">
                <input
                  type="range"
                  min="0"
                  max={duration || 100}
                  step="0.1"
                  value={currentTime}
                  onChange={handleSeek}
                  aria-label="Video timeline seek"
                  className="w-full h-1.5 rounded-lg appearance-none bg-white/30 accent-pink-500 cursor-pointer transition hover:h-2.5"
                />
              </div>

              {/* Bottom Controls Row */}
              <div className="flex items-center justify-between text-white text-sm">
                <div className="flex items-center gap-3">
                  <button
                    onClick={togglePlay}
                    aria-label={playing ? 'Pause' : 'Play'}
                    className="p-1.5 rounded-lg hover:bg-white/20 transition"
                  >
                    {playing ? <Pause size={20} /> : <Play size={20} />}
                  </button>

                  {/* Volume Controls */}
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={toggleMute}
                      aria-label={muted ? 'Unmute' : 'Mute'}
                      className="p-1.5 rounded-lg hover:bg-white/20 transition"
                    >
                      {muted || volume === 0 ? <VolumeX size={19} /> : <Volume2 size={19} />}
                    </button>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={muted ? 0 : volume}
                      onChange={handleVolumeChange}
                      aria-label="Volume level"
                      className="w-16 sm:w-20 h-1 rounded bg-white/30 accent-pink-500 cursor-pointer"
                    />
                  </div>

                  {/* Timestamp */}
                  <span className="text-xs text-white/80 font-mono">
                    {fmtTime(currentTime)} / {fmtTime(duration)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={toggleFullscreen}
                    aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
                    className="p-1.5 rounded-lg hover:bg-white/20 transition"
                  >
                    {isFullscreen ? <Minimize size={19} /> : <Maximize size={19} />}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Caption footer inside player modal */}
          {video.caption && (
            <div className="p-4 bg-zinc-950/90 text-white/90 text-sm border-t border-white/10 font-serif italic text-center">
              "{video.caption}"
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

