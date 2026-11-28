import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Shield,
  Eye,
  LogOut,
  Save,
  Trash2,
  Plus,
  Heart,
  MessageCircle,
  Key,
  Music,
  Check,
  AlertCircle,
  Sparkles,
  Film,
  Camera,
  Upload,
  Image as ImageIcon
} from 'lucide-react'
import { useBirthday } from '../context/BirthdayContext'
import AdminVideoManager from '../components/AdminVideoManager'

export default function AdminPage({ onPreview }) {
  const { token, logout, refreshData } = useBirthday()
  const [tab, setTab] = useState('guesses') // 'guesses' | 'content' | 'security'
  const [loading, setLoading] = useState(true)
  const [overview, setOverview] = useState(null)
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' })

  // Form states for birthday data editing
  const [formData, setFormData] = useState({
    name: '',
    letterTitle: '',
    letter: '',
    song: { title: '', artist: '', src: '', cover: '' },
    clues: [],
    clueClosing: '',
    finalMessage: '',
    photos: [],
  })

  // Password update state
  const [passwords, setPasswords] = useState({
    newUserPassword: '',
    newAdminPassword: '',
    newHint: '',
  })

  // Photo & Song Upload states
  const [songFile, setSongFile] = useState(null)
  const [coverFile, setCoverFile] = useState(null)
  const [uploadingSong, setUploadingSong] = useState(false)
  const [uploadingPhotoIndex, setUploadingPhotoIndex] = useState(null)

  const handleUploadPhotoFile = async (index, file) => {
    if (!file) return
    try {
      setUploadingPhotoIndex(index)
      const data = new FormData()
      data.append('photo', file)
      data.append('index', index)
      data.append('caption', formData.photos[index]?.caption || '')

      const res = await fetch('/api/admin/upload-photo', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: data,
      })
      const json = await res.json()
      if (res.ok) {
        showNotification('success', `Photo ${index + 1} uploaded & saved! 📸✨`)
        await refreshData()
        loadOverview()
      } else {
        showNotification('error', json.message || 'Failed to upload photo')
      }
    } catch (e) {
      showNotification('error', 'Network error uploading photo')
    } finally {
      setUploadingPhotoIndex(null)
    }
  }

  const handleUploadSongSubmit = async (e) => {
    e.preventDefault()
    if (!songFile && !coverFile) {
      showNotification('error', 'Please select an MP3 audio file or album cover image')
      return
    }

    try {
      setUploadingSong(true)
      const data = new FormData()
      if (songFile) data.append('song', songFile)
      if (coverFile) data.append('cover', coverFile)
      data.append('title', formData.song.title)
      data.append('artist', formData.song.artist)

      const res = await fetch('/api/admin/upload-song', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: data,
      })
      const json = await res.json()
      if (res.ok) {
        showNotification('success', 'Song & album cover uploaded successfully! 🎶💖')
        setSongFile(null)
        setCoverFile(null)
        await refreshData()
        loadOverview()
      } else {
        showNotification('error', json.message || 'Failed to upload song')
      }
    } catch (e) {
      showNotification('error', 'Network error uploading song')
    } finally {
      setUploadingSong(false)
    }
  }

  const loadOverview = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        const json = await res.json()
        setOverview(json.data)
        if (json.data.birthdayData) {
          setFormData({
            name: json.data.birthdayData.name || '',
            letterTitle: json.data.birthdayData.letterTitle || '',
            letter: json.data.birthdayData.letter || '',
            song: json.data.birthdayData.song || { title: '', artist: '', src: '', cover: '' },
            clues: json.data.birthdayData.clues || [],
            clueClosing: json.data.birthdayData.clueClosing || '',
            finalMessage: json.data.birthdayData.finalMessage || '',
            photos: json.data.birthdayData.photos || [],
          })
        }
        if (json.data.settings) {
          setPasswords((p) => ({ ...p, newHint: json.data.settings.passwordHint || '' }))
        }
      }
    } catch (e) {
      console.error('Failed to load admin overview:', e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadOverview()
  }, [token])

  const showNotification = (type, text) => {
    setStatusMsg({ type, text })
    setTimeout(() => setStatusMsg({ type: '', text: '' }), 4000)
  }

  const handleDeleteGuess = async (id) => {
    if (!confirm('Delete this guess record?')) return
    try {
      const res = await fetch(`/api/guess/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        showNotification('success', 'Guess deleted')
        loadOverview()
      }
    } catch (e) {
      showNotification('error', 'Failed to delete guess')
    }
  }

  const handleDeleteMessage = async (id) => {
    if (!confirm('Delete this guestbook message?')) return
    try {
      const res = await fetch(`/api/messages/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        showNotification('success', 'Message deleted')
        loadOverview()
      }
    } catch (e) {
      showNotification('error', 'Failed to delete message')
    }
  }

  const handleSaveBirthdayData = async (e) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/admin/birthday-data', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      })
      const json = await res.json()
      if (res.ok) {
        showNotification('success', 'Birthday surprise content saved! 💖')
        await refreshData()
        loadOverview()
      } else {
        showNotification('error', json.message || 'Failed to save')
      }
    } catch (e) {
      showNotification('error', 'Network error while saving')
    }
  }

  const handleSavePasswords = async (e) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/admin/passwords', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(passwords),
      })
      const json = await res.json()
      if (res.ok) {
        showNotification('success', 'Passwords & hint updated successfully! 🔒')
        setPasswords((p) => ({ ...p, newUserPassword: '', newAdminPassword: '' }))
        loadOverview()
      } else {
        showNotification('error', json.message || 'Failed to update')
      }
    } catch (e) {
      showNotification('error', 'Network error')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fff0f5] via-[#f7e8ff] to-[#fce4ec] text-gray-800 p-3 sm:p-6 md:p-8 w-full overflow-x-hidden">
      <div className="max-w-5xl mx-auto">
        {/* Header Bar */}
        <header className="glass !rounded-2xl p-4 sm:p-6 mb-6 sm:mb-8 flex flex-wrap items-center justify-between gap-3 sm:gap-4 border border-rose/30 shadow-lg">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-rose to-lav grid place-items-center text-white shadow-md flex-shrink-0">
              <Shield size={22} />
            </div>
            <div>
              <h1 className="font-serif text-lg sm:text-2xl md:text-3xl font-bold">Creator Studio & Admin Panel</h1>
              <p className="text-xs sm:text-sm opacity-75">Manage Chinnayaa's little surprise world in real time 💗</p>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={onPreview}
              className="btn !bg-white/80 hover:!bg-white !text-gray-800 !py-2 !px-3.5 text-xs sm:text-sm flex items-center gap-1.5 border border-lav active:scale-95"
            >
              <Eye size={15} /> Preview Surprise
            </button>
            <button
              onClick={logout}
              className="btn !bg-rose/10 hover:!bg-rose/20 !text-rose !py-2 !px-3.5 text-xs sm:text-sm flex items-center gap-1.5 border border-rose/20 active:scale-95"
            >
              <LogOut size={15} /> Logout
            </button>
          </div>
        </header>

        {/* Global Alert Notification */}
        {statusMsg.text && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-3.5 sm:p-4 rounded-xl mb-6 flex items-center gap-2 font-medium text-xs sm:text-sm shadow ${
              statusMsg.type === 'success'
                ? 'bg-green-100 text-green-800 border border-green-300'
                : 'bg-red-100 text-red-800 border border-red-300'
            }`}
          >
            {statusMsg.type === 'success' ? <Check size={18} /> : <AlertCircle size={18} />}
            {statusMsg.text}
          </motion.div>
        )}

        {/* Navigation Tabs */}
        <div className="flex gap-2 border-b border-lav/60 mb-6 sm:mb-8 overflow-x-auto pb-2 scrollbar-none">
          <button
            onClick={() => setTab('guesses')}
            className={`px-5 py-2.5 rounded-xl font-medium text-sm flex items-center gap-2 transition ${
              tab === 'guesses' ? 'bg-rose text-white shadow' : 'glass hover:bg-white/80'
            }`}
          >
            <Heart size={16} /> Received Guesses & Notes
            {overview?.stats && (
              <span className="ml-1 text-xs px-2 py-0.5 rounded-full bg-white/20">
                {overview.stats.totalGuesses + overview.stats.totalMessages}
              </span>
            )}
          </button>
          <button
            onClick={() => setTab('videos')}
            className={`px-5 py-2.5 rounded-xl font-medium text-sm flex items-center gap-2 transition ${
              tab === 'videos' ? 'bg-rose text-white shadow' : 'glass hover:bg-white/80'
            }`}
          >
            <Film size={16} /> Manage Videos 🎬
            {overview?.videos && (
              <span className="ml-1 text-xs px-2 py-0.5 rounded-full bg-white/20">
                {overview.videos.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setTab('content')}
            className={`px-5 py-2.5 rounded-xl font-medium text-sm flex items-center gap-2 transition ${
              tab === 'content' ? 'bg-rose text-white shadow' : 'glass hover:bg-white/80'
            }`}
          >
            <Sparkles size={16} /> Edit Birthday Content
          </button>
          <button
            onClick={() => setTab('security')}
            className={`px-5 py-2.5 rounded-xl font-medium text-sm flex items-center gap-2 transition ${
              tab === 'security' ? 'bg-rose text-white shadow' : 'glass hover:bg-white/80'
            }`}
          >
            <Key size={16} /> Passwords & Access
          </button>
        </div>

        {/* TAB 1: Guesses & Notes */}
        {tab === 'guesses' && (
          <div className="space-y-8">
            {/* Guesses from Chinnayaa */}
            <div className="glass !rounded-2xl p-6 shadow-md border border-lav/40">
              <h2 className="font-serif text-2xl font-bold flex items-center gap-2 mb-4 text-rose">
                <span>🤫</span> Guesses Submitted ({overview?.guesses?.length || 0})
              </h2>
              {overview?.guesses?.length === 0 ? (
                <p className="opacity-60 italic py-4">No guesses submitted yet. Chinnayaa hasn't guessed yet! 🌸</p>
              ) : (
                <div className="grid gap-3">
                  {overview?.guesses?.map((g) => (
                    <div
                      key={g.id}
                      className="p-4 rounded-xl bg-white/80 border border-rose/20 flex items-start justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-gray-900">{g.name}</span>
                          <span className="text-xs opacity-50">
                            {new Date(g.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-lg font-serif mt-1 font-semibold text-rose">
                          Guess: "{g.guess}"
                        </p>
                        {g.note && <p className="text-sm text-gray-600 mt-1">Note: {g.note}</p>}
                      </div>
                      <button
                        onClick={() => handleDeleteGuess(g.id)}
                        className="text-red-500 hover:text-red-700 p-2 rounded-lg hover:bg-red-50 transition"
                        title="Delete record"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Guestbook Messages */}
            <div className="glass !rounded-2xl p-6 shadow-md border border-lav/40">
              <h2 className="font-serif text-2xl font-bold flex items-center gap-2 mb-4 text-gray-800">
                <MessageCircle size={22} className="text-rose" /> Guestbook Messages & Replies (
                {overview?.messages?.length || 0})
              </h2>
              {overview?.messages?.length === 0 ? (
                <p className="opacity-60 italic py-4">No notes yet.</p>
              ) : (
                <div className="grid gap-3">
                  {overview?.messages?.map((m) => (
                    <div
                      key={m.id}
                      className="p-4 rounded-xl bg-white/80 border border-lav flex items-start justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{m.emoji || '💖'}</span>
                          <span className="font-bold">{m.name}</span>
                          <span className="text-xs opacity-50">
                            {new Date(m.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700 mt-2 whitespace-pre-wrap">{m.text}</p>
                      </div>
                      <button
                        onClick={() => handleDeleteMessage(m.id)}
                        className="text-red-500 hover:text-red-700 p-2 rounded-lg hover:bg-red-50 transition"
                        title="Delete message"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: Video Memories Management */}
        {tab === 'videos' && (
          <AdminVideoManager
            token={token}
            videos={overview?.videos || []}
            onRefresh={loadOverview}
            showNotification={showNotification}
          />
        )}

        {/* TAB 2: Edit Birthday Content */}
        {tab === 'content' && (
          <form onSubmit={handleSaveBirthdayData} className="space-y-6">
            <div className="glass !rounded-2xl p-6 shadow-md border border-lav/40 space-y-4">
              <h2 className="font-serif text-2xl font-bold text-gray-800">General Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase mb-1 opacity-75">
                    Celebrant Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full rounded-xl bg-white/80 p-3 text-sm border border-lav focus:border-rose outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase mb-1 opacity-75">
                    Letter Title
                  </label>
                  <input
                    type="text"
                    value={formData.letterTitle}
                    onChange={(e) => setFormData({ ...formData, letterTitle: e.target.value })}
                    className="w-full rounded-xl bg-white/80 p-3 text-sm border border-lav focus:border-rose outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase mb-1 opacity-75">
                  The Secret Letter (Heartfelt message)
                </label>
                <textarea
                  rows={8}
                  value={formData.letter}
                  onChange={(e) => setFormData({ ...formData, letter: e.target.value })}
                  className="w-full rounded-xl bg-white/80 p-3 text-sm border border-lav focus:border-rose outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase mb-1 opacity-75">
                  Final Wish / Message
                </label>
                <textarea
                  rows={3}
                  value={formData.finalMessage}
                  onChange={(e) => setFormData({ ...formData, finalMessage: e.target.value })}
                  className="w-full rounded-xl bg-white/80 p-3 text-sm border border-lav focus:border-rose outline-none"
                />
              </div>
            </div>

            {/* Song Information & Direct Upload */}
            <div className="glass !rounded-2xl p-6 shadow-md border border-lav/40 space-y-4">
              <h2 className="font-serif text-2xl font-bold text-gray-800 flex items-center gap-2">
                <Music size={22} className="text-rose" /> Song Information & Audio Upload 🎶
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase mb-1 opacity-75">
                    Song Title
                  </label>
                  <input
                    type="text"
                    value={formData.song.title}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        song: { ...formData.song, title: e.target.value },
                      })
                    }
                    className="w-full rounded-xl bg-white/80 p-3 text-sm border border-lav outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase mb-1 opacity-75">
                    Artist Name
                  </label>
                  <input
                    type="text"
                    value={formData.song.artist}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        song: { ...formData.song, artist: e.target.value },
                      })
                    }
                    className="w-full rounded-xl bg-white/80 p-3 text-sm border border-lav outline-none"
                  />
                </div>
              </div>

              {/* Direct Upload Row for Audio & Cover */}
              <div className="p-4 rounded-xl bg-pink-50/60 border border-rose/30 space-y-3">
                <h4 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                  <Upload size={16} className="text-rose" /> Upload Your Song & Album Cover File
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Select MP3 Audio File (.mp3, .m4a, .wav)
                    </label>
                    <input
                      type="file"
                      accept="audio/*,.mp3,.m4a,.wav,.ogg"
                      onChange={(e) => setSongFile(e.target.files?.[0] || null)}
                      className="w-full text-xs"
                    />
                    {songFile && (
                      <p className="text-[11px] text-green-700 font-semibold mt-1">
                        Selected: {songFile.name}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Select Cover Image (.jpg, .png, .webp)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
                      className="w-full text-xs"
                    />
                    {coverFile && (
                      <p className="text-[11px] text-green-700 font-semibold mt-1">
                        Selected: {coverFile.name}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  {formData.song.src && (
                    <audio controls src={formData.song.src} className="h-9 w-64 max-w-full" />
                  )}
                  <button
                    type="button"
                    onClick={handleUploadSongSubmit}
                    disabled={uploadingSong || (!songFile && !coverFile)}
                    className="btn !py-2 !px-5 text-xs flex items-center gap-1.5 ml-auto"
                  >
                    <Upload size={14} />
                    {uploadingSong ? 'Uploading Song…' : 'Upload Song & Cover 🎶'}
                  </button>
                </div>
              </div>
            </div>

            {/* Photo Memories Gallery Manager */}
            <div className="glass !rounded-2xl p-6 shadow-md border border-lav/40 space-y-4">
              <div className="flex items-center justify-between border-b border-lav/60 pb-3">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-gray-800 flex items-center gap-2">
                    <Camera size={22} className="text-rose" /> Photo Memories (10 Photos) 📸
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Click "Upload Photo" on any memory card to replace placeholders with Chinnayaa's real pictures!
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {formData.photos.map((p, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-white/80 border border-lav shadow-xs flex flex-col justify-between"
                  >
                    <div className="relative aspect-square rounded-lg overflow-hidden bg-pink-50 mb-2 border border-rose/10 group">
                      <img
                        src={p.src}
                        alt=""
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.onerror = null
                          e.currentTarget.src =
                            'data:image/svg+xml,' +
                            encodeURIComponent(
                              `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" fill="#fcddec"><rect width="200" height="200"/><text x="100" y="105" font-size="28" text-anchor="middle">💗</text><text x="100" y="140" font-size="12" fill="#888" text-anchor="middle">Photo ${idx + 1}</text></svg>`
                            )
                        }}
                      />
                      <label className="absolute inset-0 bg-black/40 text-white text-xs font-semibold flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer p-2 text-center backdrop-blur-xs">
                        <Camera size={20} className="mb-1" />
                        <span>Change Photo {idx + 1}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleUploadPhotoFile(idx, e.target.files?.[0] || null)
                          }
                        />
                      </label>
                      {uploadingPhotoIndex === idx && (
                        <div className="absolute inset-0 bg-black/60 text-white text-xs font-semibold grid place-items-center">
                          Uploading…
                        </div>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-bold text-gray-600">
                        <span>Photo {idx + 1}</span>
                        <label className="text-rose hover:underline cursor-pointer">
                          Upload
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleUploadPhotoFile(idx, e.target.files?.[0] || null)
                            }
                          />
                        </label>
                      </div>
                      <input
                        type="text"
                        value={p.caption || ''}
                        placeholder={`Caption ${idx + 1}`}
                        onChange={(e) => {
                          const newPhotos = [...formData.photos]
                          newPhotos[idx] = { ...newPhotos[idx], caption: e.target.value }
                          setFormData({ ...formData, photos: newPhotos })
                        }}
                        className="w-full rounded-lg bg-gray-50 px-2 py-1 text-xs border border-lav outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Clues */}
            <div className="glass !rounded-2xl p-6 shadow-md border border-lav/40 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-bold text-gray-800">
                  Clues to Guess Who Made It
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      clues: [...formData.clues, 'New clue about yourself...'],
                    })
                  }
                  className="btn !py-1.5 !px-3 text-xs flex items-center gap-1"
                >
                  <Plus size={14} /> Add Clue
                </button>
              </div>

              <div className="space-y-3">
                {formData.clues.map((c, idx) => (
                  <div key={idx} className="flex gap-2 items-center">
                    <span className="text-sm font-semibold opacity-60 w-6">{idx + 1}.</span>
                    <input
                      type="text"
                      value={c}
                      onChange={(e) => {
                        const newClues = [...formData.clues]
                        newClues[idx] = e.target.value
                        setFormData({ ...formData, clues: newClues })
                      }}
                      className="flex-1 rounded-xl bg-white/80 p-2.5 text-sm border border-lav outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const newClues = formData.clues.filter((_, i) => i !== idx)
                        setFormData({ ...formData, clues: newClues })
                      }}
                      className="text-red-500 hover:text-red-700 p-2"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase mb-1 opacity-75">
                  Clue Closing Sentence
                </label>
                <textarea
                  rows={2}
                  value={formData.clueClosing}
                  onChange={(e) => setFormData({ ...formData, clueClosing: e.target.value })}
                  className="w-full rounded-xl bg-white/80 p-3 text-sm border border-lav outline-none"
                />
              </div>
            </div>

            <div className="text-right">
              <button type="submit" className="btn !py-3 !px-8 text-base flex items-center gap-2 ml-auto">
                <Save size={18} /> Save All Birthday Content 💖
              </button>
            </div>
          </form>
        )}

        {/* TAB 3: Passwords & Security */}
        {tab === 'security' && (
          <form onSubmit={handleSavePasswords} className="space-y-6">
            <div className="glass !rounded-2xl p-6 shadow-md border border-lav/40 space-y-4 max-w-xl mx-auto">
              <h2 className="font-serif text-2xl font-bold text-gray-800 flex items-center gap-2">
                <Key size={22} className="text-rose" /> Password & Access Management
              </h2>
              <p className="text-sm opacity-75">
                Passwords are securely validated on the server and hashed with bcrypt.
              </p>

              <div>
                <label className="block text-xs font-semibold uppercase mb-1 opacity-75">
                  Chinnayaa's Entry Password
                </label>
                <input
                  type="text"
                  placeholder="Enter new password (leave blank to keep current)"
                  value={passwords.newUserPassword}
                  onChange={(e) => setPasswords({ ...passwords, newUserPassword: e.target.value })}
                  className="w-full rounded-xl bg-white/80 p-3 text-sm border border-lav focus:border-rose outline-none"
                />
                <span className="text-xs opacity-60">Default: mylittlesecret</span>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase mb-1 opacity-75">
                  Admin / Studio Password
                </label>
                <input
                  type="text"
                  placeholder="Enter new admin password (leave blank to keep current)"
                  value={passwords.newAdminPassword}
                  onChange={(e) => setPasswords({ ...passwords, newAdminPassword: e.target.value })}
                  className="w-full rounded-xl bg-white/80 p-3 text-sm border border-lav focus:border-rose outline-none"
                />
                <span className="text-xs opacity-60">Default: admin123</span>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase mb-1 opacity-75">
                  Password Hint (displayed publicly on login screen)
                </label>
                <input
                  type="text"
                  value={passwords.newHint}
                  onChange={(e) => setPasswords({ ...passwords, newHint: e.target.value })}
                  className="w-full rounded-xl bg-white/80 p-3 text-sm border border-lav focus:border-rose outline-none"
                />
              </div>

              <button type="submit" className="btn w-full !py-3 flex items-center justify-center gap-2">
                <Save size={18} /> Update Passwords & Hint 🔒
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

