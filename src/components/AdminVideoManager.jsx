import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Upload,
  Play,
  Star,
  Trash2,
  Edit3,
  MoveUp,
  MoveDown,
  Eye,
  EyeOff,
  RefreshCw,
  Clock,
  Calendar,
  Check,
  X,
  FileVideo,
  Sparkles,
  Film
} from 'lucide-react'
import CustomVideoPlayer from './CustomVideoPlayer'

const TITLE_SUGGESTIONS = [
  'Little Moments, Big Memories',
  'A Collection of Smiles',
  'Moments Worth Keeping',
  'Just a Little Something for You',
  'Memories That Make Me Smile',
  'A Sunny Day With You',
  'Laughing Without a Care'
]

export default function AdminVideoManager({ token, videos = [], onRefresh, showNotification }) {
  const [showUploadForm, setShowUploadForm] = useState(false)
  const [uploading, setUploading] = useState(false)

  // Upload Form State
  const [videoFile, setVideoFile] = useState(null)
  const [thumbFile, setThumbFile] = useState(null)
  const [thumbPreview, setThumbPreview] = useState('')
  const [title, setTitle] = useState('')
  const [caption, setCaption] = useState('')
  const [description, setDescription] = useState('')
  const [videoDate, setVideoDate] = useState('')
  const [duration, setDuration] = useState('0:45')
  const [isFeatured, setIsFeatured] = useState(false)
  const [isPublished, setIsPublished] = useState(true)

  // Edit Video State
  const [editingVideo, setEditingVideo] = useState(null)
  const [editTitle, setEditTitle] = useState('')
  const [editCaption, setEditCaption] = useState('')
  const [editDesc, setEditDesc] = useState('')
  const [editDate, setEditDate] = useState('')
  const [editDuration, setEditDuration] = useState('')

  // Replace Video/Thumbnail State
  const [replaceTarget, setReplaceTarget] = useState(null)
  const [replaceVideoFile, setReplaceVideoFile] = useState(null)
  const [replaceThumbFile, setReplaceThumbFile] = useState(null)
  const [replacing, setReplacing] = useState(false)

  // Player Preview Modal
  const [previewVideo, setPreviewVideo] = useState(null)

  // Handle Thumbnail selection and preview
  const handleThumbSelect = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        showNotification('error', 'Thumbnail file size must be less than 10MB')
        return
      }
      setThumbFile(file)
      const reader = new FileReader()
      reader.onload = () => setThumbPreview(reader.result)
      reader.readAsDataURL(file)
    }
  }

  // Handle Video file selection & auto duration
  const handleVideoSelect = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 100 * 1024 * 1024) {
        showNotification('error', 'Video file size must be under 100MB')
        return
      }
      setVideoFile(file)
      if (!title) {
        const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ')
        setTitle(cleanName.charAt(0).toUpperCase() + cleanName.slice(1))
      }
      // Try to read duration
      try {
        const v = document.createElement('video')
        v.preload = 'metadata'
        v.onloadedmetadata = () => {
          window.URL.revokeObjectURL(v.src)
          const m = Math.floor(v.duration / 60)
          const s = Math.floor(v.duration % 60)
          setDuration(`${m}:${s.toString().padStart(2, '0')}`)
        }
        v.src = URL.createObjectURL(file)
      } catch (err) {
        // Ignore
      }
    }
  }

  // Upload Video Submit
  const handleUploadSubmit = async (e) => {
    e.preventDefault()
    if (!videoFile) {
      showNotification('error', 'Please select an MP4, WebM, or MOV video file')
      return
    }

    try {
      setUploading(true)
      const formData = new FormData()
      formData.append('video', videoFile)
      if (thumbFile) formData.append('thumbnail', thumbFile)
      formData.append('title', title || 'Untitled Birthday Memory')
      formData.append('caption', caption)
      formData.append('description', description)
      formData.append('video_date', videoDate)
      formData.append('duration', duration)
      formData.append('is_featured', isFeatured)
      formData.append('is_published', isPublished)
      formData.append('display_order', videos.length + 1)

      const res = await fetch('/api/videos/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      })

      const json = await res.json()
      if (res.ok) {
        showNotification('success', 'Video memory uploaded & published successfully! 🎬✨')
        // Reset form
        setVideoFile(null)
        setThumbFile(null)
        setThumbPreview('')
        setTitle('')
        setCaption('')
        setDescription('')
        setVideoDate('')
        setShowUploadForm(false)
        await onRefresh()
      } else {
        showNotification('error', json.message || 'Failed to upload video')
      }
    } catch (err) {
      showNotification('error', 'Network error during upload')
    } finally {
      setUploading(false)
    }
  }

  // Delete Video
  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to permanently delete this video memory?')) return
    try {
      const res = await fetch(`/api/videos/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        showNotification('success', 'Video memory deleted 🎬')
        await onRefresh()
      } else {
        showNotification('error', 'Failed to delete video')
      }
    } catch (e) {
      showNotification('error', 'Error deleting video')
    }
  }

  // Toggle Featured
  const handleToggleFeatured = async (id) => {
    try {
      const res = await fetch(`/api/videos/${id}/featured`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        showNotification('success', 'Featured birthday video selected! 🌟')
        await onRefresh()
      }
    } catch (e) {
      showNotification('error', 'Failed to set featured video')
    }
  }

  // Toggle Publish
  const handleTogglePublish = async (id) => {
    try {
      const res = await fetch(`/api/videos/${id}/publish`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      })
      const json = await res.json()
      if (res.ok) {
        showNotification('success', json.message)
        await onRefresh()
      }
    } catch (e) {
      showNotification('error', 'Failed to update publish status')
    }
  }

  // Reorder Videos
  const handleMove = async (index, direction) => {
    const targetIdx = index + direction
    if (targetIdx < 0 || targetIdx >= videos.length) return

    const newOrder = [...videos]
    const temp = newOrder[index]
    newOrder[index] = newOrder[targetIdx]
    newOrder[targetIdx] = temp

    const orderedIds = newOrder.map((v) => v.id)
    try {
      const res = await fetch('/api/videos/reorder/list', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ orderedIds }),
      })
      if (res.ok) {
        await onRefresh()
      }
    } catch (e) {
      showNotification('error', 'Failed to reorder')
    }
  }

  // Open Edit Modal
  const startEdit = (v) => {
    setEditingVideo(v)
    setEditTitle(v.title || '')
    setEditCaption(v.caption || '')
    setEditDesc(v.description || '')
    setEditDate(v.video_date || '')
    setEditDuration(v.duration || '')
  }

  // Save Edit
  const handleSaveEdit = async (e) => {
    e.preventDefault()
    if (!editingVideo) return
    try {
      const res = await fetch(`/api/videos/${editingVideo.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: editTitle,
          caption: editCaption,
          description: editDesc,
          video_date: editDate,
          duration: editDuration,
        }),
      })
      if (res.ok) {
        showNotification('success', 'Video details updated! 🎬')
        setEditingVideo(null)
        await onRefresh()
      }
    } catch (e) {
      showNotification('error', 'Failed to update video')
    }
  }

  // Submit Replace Files
  const handleReplaceSubmit = async (e) => {
    e.preventDefault()
    if (!replaceTarget || (!replaceVideoFile && !replaceThumbFile)) return
    try {
      setReplacing(true)
      const formData = new FormData()
      if (replaceVideoFile) formData.append('video', replaceVideoFile)
      if (replaceThumbFile) formData.append('thumbnail', replaceThumbFile)

      const res = await fetch(`/api/videos/${replaceTarget.id}/replace`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      })

      if (res.ok) {
        showNotification('success', 'Video files replaced successfully! 🎬')
        setReplaceTarget(null)
        setReplaceVideoFile(null)
        setReplaceThumbFile(null)
        await onRefresh()
      } else {
        showNotification('error', 'Failed to replace files')
      }
    } catch (e) {
      showNotification('error', 'Error replacing files')
    } finally {
      setReplacing(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 glass !rounded-2xl p-6 border border-rose/30 shadow-md">
        <div>
          <h2 className="font-serif text-2xl font-bold flex items-center gap-2 text-gray-800">
            <Film size={24} className="text-rose" /> Video Memories Gallery Management
          </h2>
          <p className="text-sm opacity-75 mt-1">
            Upload personal MP4/WebM/MOV videos for Chinnayaa, manage thumbnails, and select the
            featured birthday reel.
          </p>
        </div>

        <button
          onClick={() => setShowUploadForm(!showUploadForm)}
          className="btn !py-2.5 !px-5 flex items-center gap-2 shadow"
        >
          {showUploadForm ? <X size={16} /> : <Upload size={16} />}
          {showUploadForm ? 'Close Upload Form' : 'Upload New Video 🎬'}
        </button>
      </div>

      {/* Upload Video Form Card */}
      <AnimatePresence>
        {showUploadForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleUploadSubmit}
            className="glass !rounded-2xl p-6 border border-rose/40 shadow-xl space-y-6 overflow-hidden"
          >
            <div className="border-b border-rose/20 pb-3 flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold text-rose flex items-center gap-2">
                <Upload size={20} /> Add a New Video Memory
              </h3>
              <span className="text-xs text-gray-500">Supported: MP4, WebM, MOV (up to 100MB)</span>
            </div>

            {/* File Pickers Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Video File Picker */}
              <div className="p-4 rounded-xl border-2 border-dashed border-rose/30 bg-white/60 hover:bg-white/80 transition text-center">
                <FileVideo className="mx-auto text-rose mb-2" size={32} />
                <label className="block text-sm font-bold text-gray-800 cursor-pointer">
                  Select Video File (MP4 / WebM / MOV) *
                  <input
                    type="file"
                    required
                    accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
                    onChange={handleVideoSelect}
                    className="hidden"
                  />
                </label>
                {videoFile ? (
                  <p className="mt-2 text-xs text-green-700 font-semibold bg-green-50 p-1.5 rounded-lg border border-green-200">
                    Selected: {videoFile.name} ({(videoFile.size / (1024 * 1024)).toFixed(1)} MB)
                  </p>
                ) : (
                  <p className="mt-1 text-xs opacity-60">Click to choose from your computer or phone</p>
                )}
              </div>

              {/* Custom Thumbnail Picker */}
              <div className="p-4 rounded-xl border-2 border-dashed border-lav/60 bg-white/60 hover:bg-white/80 transition text-center">
                {thumbPreview ? (
                  <img
                    src={thumbPreview}
                    alt="Preview"
                    className="w-24 h-16 object-cover mx-auto rounded-lg mb-2 shadow"
                  />
                ) : (
                  <Film className="mx-auto text-lav mb-2" size={32} />
                )}
                <label className="block text-sm font-bold text-gray-800 cursor-pointer">
                  Custom Thumbnail (Optional)
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleThumbSelect}
                    className="hidden"
                  />
                </label>
                <p className="mt-1 text-xs opacity-60">
                  {thumbFile ? thumbFile.name : 'JPEG, PNG, WebP (default cinematic SVG used if empty)'}
                </p>
              </div>
            </div>

            {/* Title & Suggestion Chips */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-gray-700">
                Video Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. A Little Something Special for You"
                className="w-full rounded-xl bg-white/80 p-3 text-sm border border-lav focus:border-rose outline-none"
              />
              <div className="mt-2 flex flex-wrap gap-1.5 items-center">
                <span className="text-[11px] text-gray-500 font-medium">Quick suggestions:</span>
                {TITLE_SUGGESTIONS.map((sug) => (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => setTitle(sug)}
                    className="text-[11px] px-2.5 py-1 rounded-full bg-white/70 hover:bg-rose/10 text-rose border border-rose/20 transition"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            </div>

            {/* Caption & Description */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-gray-700">
                  Short Caption (shown on video card)
                </label>
                <textarea
                  rows={2}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="e.g. That laugh that always makes my day brighter..."
                  className="w-full rounded-xl bg-white/80 p-3 text-sm border border-lav focus:border-rose outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-gray-700">
                  Story / Description (Optional)
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="A longer note about this memory..."
                  className="w-full rounded-xl bg-white/80 p-3 text-sm border border-lav focus:border-rose outline-none resize-none"
                />
              </div>
            </div>

            {/* Date, Duration & Flags */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-gray-700">
                  Date / Occasion
                </label>
                <input
                  type="text"
                  value={videoDate}
                  onChange={(e) => setVideoDate(e.target.value)}
                  placeholder="e.g. Summer Afternoon / Oct 2024"
                  className="w-full rounded-xl bg-white/80 p-2.5 text-sm border border-lav outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-gray-700">
                  Duration (mm:ss)
                </label>
                <input
                  type="text"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="e.g. 0:45"
                  className="w-full rounded-xl bg-white/80 p-2.5 text-sm border border-lav outline-none"
                />
              </div>

              <div className="flex flex-col justify-center gap-2 pt-2">
                <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="accent-pink-500 w-4 h-4"
                  />
                  <span>🌟 Set as Featured Birthday Video</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                    className="accent-pink-500 w-4 h-4"
                  />
                  <span>👁️ Publish Immediately</span>
                </label>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowUploadForm(false)}
                className="btn !bg-white/70 hover:!bg-white !text-gray-700 !py-2 !px-4 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={uploading}
                className="btn !py-2.5 !px-8 flex items-center gap-2"
              >
                <Upload size={16} />
                {uploading ? 'Uploading & Encrypting… 🎬' : 'Upload Video Memory ✨'}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Videos List Grid / Table */}
      <div className="glass !rounded-2xl p-6 shadow-md border border-lav/40 space-y-4">
        <div className="flex items-center justify-between border-b border-lav/60 pb-3">
          <h3 className="font-serif text-xl font-bold text-gray-800">
            Uploaded Video Memories ({videos.length})
          </h3>
          <span className="text-xs text-gray-500">
            Drag / move order affects gallery display sequence
          </span>
        </div>

        {videos.length === 0 ? (
          <div className="text-center py-12 space-y-3">
            <Film size={40} className="mx-auto text-rose/40" />
            <p className="font-serif text-lg text-gray-700">No video memories added yet.</p>
            <p className="text-xs text-gray-500 max-w-sm mx-auto">
              Click "Upload New Video 🎬" above to add your first memory video for Chinnayaa!
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {videos.map((v, idx) => (
              <motion.div
                key={v.id}
                layout
                className={`p-4 rounded-2xl bg-white/80 border transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm hover:shadow ${
                  v.is_featured ? 'border-2 border-rose/60 bg-pink-50/40' : 'border-lav'
                }`}
              >
                {/* Left: Thumbnail & Info */}
                <div className="flex items-start sm:items-center gap-4 flex-1">
                  {/* Order Index & Reorder Buttons */}
                  <div className="flex flex-col items-center justify-center gap-1 text-gray-400">
                    <button
                      disabled={idx === 0}
                      onClick={() => handleMove(idx, -1)}
                      className="p-1 hover:text-rose disabled:opacity-20 transition"
                      title="Move Up"
                    >
                      <MoveUp size={15} />
                    </button>
                    <span className="text-xs font-bold font-mono text-gray-600">{idx + 1}</span>
                    <button
                      disabled={idx === videos.length - 1}
                      onClick={() => handleMove(idx, 1)}
                      className="p-1 hover:text-rose disabled:opacity-20 transition"
                      title="Move Down"
                    >
                      <MoveDown size={15} />
                    </button>
                  </div>

                  {/* Thumbnail / Play Preview */}
                  <div
                    onClick={() => setPreviewVideo(v)}
                    className="relative w-28 h-18 sm:w-32 sm:h-20 rounded-xl overflow-hidden bg-black/80 flex-shrink-0 cursor-pointer group shadow"
                  >
                    {v.thumbnail_url ? (
                      <img
                        src={v.thumbnail_url}
                        alt=""
                        className="w-full h-full object-cover group-hover:scale-105 transition"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-rose/30 to-lav/40 grid place-items-center text-xs text-rose font-bold">
                        🎬 Memory
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 grid place-items-center transition">
                      <Play size={18} className="fill-white text-white drop-shadow" />
                    </div>
                    {v.duration && (
                      <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/70 text-[10px] text-white font-mono">
                        {v.duration}
                      </span>
                    )}
                  </div>

                  {/* Video Meta Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-serif font-bold text-base text-gray-900 truncate">
                        {v.title}
                      </h4>
                      {v.is_featured && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose text-white shadow-xs">
                          🌟 Featured Birthday Reel
                        </span>
                      )}
                      {v.is_published ? (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-green-100 text-green-700 border border-green-200 flex items-center gap-1">
                          <Eye size={10} /> Published
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 border border-gray-300 flex items-center gap-1">
                          <EyeOff size={10} /> Draft (Hidden)
                        </span>
                      )}
                    </div>

                    {v.caption && (
                      <p className="text-xs text-gray-600 mt-1 line-clamp-1 italic">
                        "{v.caption}"
                      </p>
                    )}

                    <div className="flex items-center gap-3 mt-1.5 text-[11px] text-gray-400">
                      {v.video_date && (
                        <span className="flex items-center gap-1 text-gray-600 font-medium">
                          <Calendar size={11} /> {v.video_date}
                        </span>
                      )}
                      <span>Format: {v.mime_type || 'video/mp4'}</span>
                      {v.size_bytes > 0 && (
                        <span>Size: {(v.size_bytes / (1024 * 1024)).toFixed(1)} MB</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0 self-end md:self-center">
                  {/* Preview Button */}
                  <button
                    onClick={() => setPreviewVideo(v)}
                    className="p-2 rounded-xl text-gray-600 hover:text-rose hover:bg-rose/10 transition"
                    title="Watch video preview"
                  >
                    <Play size={16} />
                  </button>

                  {/* Star as Featured */}
                  <button
                    onClick={() => handleToggleFeatured(v.id)}
                    className={`p-2 rounded-xl transition ${
                      v.is_featured
                        ? 'text-yellow-500 bg-yellow-50 hover:bg-yellow-100'
                        : 'text-gray-400 hover:text-yellow-500 hover:bg-yellow-50'
                    }`}
                    title={v.is_featured ? 'Featured Birthday Video' : 'Set as Featured Video'}
                  >
                    <Star size={16} className={v.is_featured ? 'fill-yellow-500' : ''} />
                  </button>

                  {/* Publish / Unpublish */}
                  <button
                    onClick={() => handleTogglePublish(v.id)}
                    className="p-2 rounded-xl text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition"
                    title={v.is_published ? 'Unpublish (hide from visitor)' : 'Publish to gallery'}
                  >
                    {v.is_published ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>

                  {/* Replace Files */}
                  <button
                    onClick={() => setReplaceTarget(v)}
                    className="p-2 rounded-xl text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 transition"
                    title="Replace video or thumbnail file"
                  >
                    <RefreshCw size={16} />
                  </button>

                  {/* Edit Details */}
                  <button
                    onClick={() => startEdit(v)}
                    className="p-2 rounded-xl text-gray-500 hover:text-blue-600 hover:bg-blue-50 transition"
                    title="Edit title & captions"
                  >
                    <Edit3 size={16} />
                  </button>

                  {/* Delete Button */}
                  <button
                    onClick={() => handleDelete(v.id)}
                    className="p-2 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 transition"
                    title="Delete video"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Video Modal */}
      <AnimatePresence>
        {editingVideo && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm grid place-items-center p-4">
            <motion.form
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onSubmit={handleSaveEdit}
              className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-4 border border-rose/30"
            >
              <div className="flex items-center justify-between border-b pb-2">
                <h3 className="font-serif text-xl font-bold text-gray-800">
                  Edit Video Memory Details
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingVideo(null)}
                  className="p-1 text-gray-400 hover:text-gray-700"
                >
                  <X size={18} />
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded-xl bg-gray-50 p-2.5 text-sm border outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase mb-1">Caption</label>
                <textarea
                  rows={2}
                  value={editCaption}
                  onChange={(e) => setEditCaption(e.target.value)}
                  className="w-full rounded-xl bg-gray-50 p-2.5 text-sm border outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase mb-1">Story / Note</label>
                <textarea
                  rows={2}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full rounded-xl bg-gray-50 p-2.5 text-sm border outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase mb-1">Date Tag</label>
                  <input
                    type="text"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="w-full rounded-xl bg-gray-50 p-2.5 text-sm border outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase mb-1">Duration</label>
                  <input
                    type="text"
                    value={editDuration}
                    onChange={(e) => setEditDuration(e.target.value)}
                    className="w-full rounded-xl bg-gray-50 p-2.5 text-sm border outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingVideo(null)}
                  className="btn !bg-gray-100 hover:!bg-gray-200 !text-gray-700 !py-2 !px-4 text-sm"
                >
                  Cancel
                </button>
                <button type="submit" className="btn !py-2 !px-6 text-sm">
                  Save Changes 💾
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* Replace Files Modal */}
      <AnimatePresence>
        {replaceTarget && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm grid place-items-center p-4">
            <motion.form
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onSubmit={handleReplaceSubmit}
              className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4 border border-rose/30"
            >
              <div className="flex items-center justify-between border-b pb-2">
                <h3 className="font-serif text-lg font-bold text-gray-800">
                  Replace Video or Thumbnail
                </h3>
                <button
                  type="button"
                  onClick={() => setReplaceTarget(null)}
                  className="p-1 text-gray-400 hover:text-gray-700"
                >
                  <X size={18} />
                </button>
              </div>

              <p className="text-xs text-gray-600">
                Updating files for: <span className="font-bold">{replaceTarget.title}</span>
              </p>

              <div>
                <label className="block text-xs font-semibold uppercase mb-1">
                  Replace Video File (Optional)
                </label>
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
                  onChange={(e) => setReplaceVideoFile(e.target.files?.[0] || null)}
                  className="w-full text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase mb-1">
                  Replace Thumbnail Image (Optional)
                </label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setReplaceThumbFile(e.target.files?.[0] || null)}
                  className="w-full text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReplaceTarget(null)}
                  className="btn !bg-gray-100 hover:!bg-gray-200 !text-gray-700 !py-2 !px-4 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={replacing || (!replaceVideoFile && !replaceThumbFile)}
                  className="btn !py-2 !px-6 text-sm"
                >
                  {replacing ? 'Uploading…' : 'Upload Replacement 🔄'}
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* Interactive Video Player Preview */}
      {previewVideo && (
        <CustomVideoPlayer video={previewVideo} onClose={() => setPreviewVideo(null)} />
      )}
    </div>
  )
}

