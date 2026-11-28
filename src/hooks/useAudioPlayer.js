import { useEffect, useRef, useState, useCallback } from 'react'
export function useAudioPlayer(src) {
  const ref = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolumeState] = useState(0.8)
  const [error, setError] = useState(false)
  useEffect(() => {
    const a = new Audio(); a.preload = 'metadata'; a.src = src; a.volume = 0.8; ref.current = a
    const on = (e, f) => a.addEventListener(e, f)
    on('timeupdate', () => setTime(a.currentTime)); on('loadedmetadata', () => setDuration(a.duration))
    on('ended', () => setPlaying(false)); on('error', () => setError(true))
    return () => { a.pause(); a.src = '' }
  }, [src])
  const toggle = useCallback(async () => {
    const a = ref.current; if (!a) return
    try { if (a.paused) { await a.play(); setPlaying(true) } else { a.pause(); setPlaying(false) } } catch { setError(true); setPlaying(false) }
  }, [])
  const seek = (t) => { if (ref.current) { ref.current.currentTime = t; setTime(t) } }
  const setVolume = (v) => { if (ref.current) ref.current.volume = v; setVolumeState(v) }
  return { playing, time, duration, volume, error, toggle, seek, setVolume }
}
