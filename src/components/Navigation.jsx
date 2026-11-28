import { useBirthday } from '../context/BirthdayContext'
import { Shield, Lock, Heart } from 'lucide-react'

export default function Navigation({ onToggleAdmin }) {
  const { role, logout, videos } = useBirthday()
  const hasVideos = videos && videos.length > 0

  const links = [
    ['welcome', 'Home 🎂'],
    ['memories', 'Photos 📸'],
    ...(hasVideos ? [['videos', 'Videos 🎬']] : []),
    ['song', 'Playlist 🎧'],
    ['letter', 'Letter 💌'],
    ['clues', 'Notes ✨'],
    ['guestbook', 'Wishes 🌸'],
    ['finale', 'Wish ❤️'],
  ]

  return (
    <nav
      aria-label="Sections"
      className="sticky top-0 z-40 glass !rounded-none !border-x-0 !border-t-0 flex items-center justify-between px-2.5 sm:px-6 py-2 gap-1.5 sm:gap-2 backdrop-blur-md bg-white/75 border-b border-pink-200/60"
    >
      {/* Brand / Title */}
      <div className="flex items-center gap-1 font-serif font-bold text-rose text-xs sm:text-base mr-1 sm:mr-2 flex-shrink-0">
        <Heart size={14} className="fill-rose text-rose animate-pulse sm:w-4 sm:h-4" />
        <span className="tracking-tight">Chinnayaa</span>
      </div>

      {/* Touch-Friendly Horizontal Swipe Links */}
      <div className="flex gap-1 sm:gap-1.5 overflow-x-auto mx-auto justify-start sm:justify-center scrollbar-none py-0.5 px-1 max-w-[65vw] sm:max-w-none">
        {links.map(([id, l]) => (
          <a
            key={id}
            href={'#' + id}
            className="px-2.5 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-semibold text-gray-700 hover:text-rose hover:bg-white/95 whitespace-nowrap transition shadow-none hover:shadow-sm flex-shrink-0 active:scale-95"
          >
            {l}
          </a>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
        <button
          onClick={onToggleAdmin}
          className="p-1.5 sm:px-2.5 sm:py-1 rounded-full text-xs font-semibold bg-rose/10 text-rose border border-rose/30 hover:bg-rose/20 flex items-center gap-1 transition cursor-pointer active:scale-95"
          title="Open Creator Admin Studio"
        >
          <Shield size={13} /> <span className="hidden sm:inline">Studio</span>
        </button>

        <button
          onClick={logout}
          title="Lock site to test the surprise login screen"
          className="p-1.5 rounded-full hover:bg-white/80 text-gray-500 hover:text-rose transition cursor-pointer active:scale-95"
        >
          <Lock size={14} className="sm:w-[15px] sm:h-[15px]" />
        </button>
      </div>
    </nav>
  )
}
