-- Supabase / PostgreSQL Schema for Chinnayaa Video Memories Gallery
-- Run this script in your Supabase SQL Editor if using Supabase & PostgreSQL

-- 1. Create Videos Table
CREATE TABLE IF NOT EXISTS videos (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT DEFAULT '',
  caption TEXT DEFAULT '',
  video_date VARCHAR(64) DEFAULT '',
  video_url TEXT NOT NULL,
  storage_path TEXT,
  thumbnail_url TEXT,
  thumbnail_path TEXT,
  duration VARCHAR(32) DEFAULT '0:00',
  mime_type VARCHAR(64) DEFAULT 'video/mp4',
  size_bytes BIGINT DEFAULT 0,
  is_featured BOOLEAN DEFAULT false,
  is_published BOOLEAN DEFAULT true,
  display_order INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Create index on display_order and created_at
CREATE INDEX IF NOT EXISTS idx_videos_display_order ON videos (display_order ASC, created_at DESC);

-- 3. Initial Sample Videos (Placeholders)
INSERT INTO videos (id, title, caption, description, video_date, video_url, thumbnail_url, duration, is_featured, is_published, display_order)
VALUES 
  ('vid-1', 'A Little Something Special for You 💗', 'The most special moment recorded just for your birthday. Every second dedicated to your smile.', 'A heartfelt video created to celebrate this wonderful day.', 'Birthday Special', '/videos/birthday-special.mp4', '', '1:15', true, true, 1),
  ('vid-2', 'Little Moments, Big Memories 🌸', 'A candid memory of you laughing without a care in the world. The kind of laugh that lights up everything.', 'Capturing pure happiness.', 'Summer Afternoon', '/videos/laughing-moment.mp4', '', '0:42', false, true, 2),
  ('vid-3', 'A Collection of Smiles ✨', 'Sunlight in your hair and warmth in your smile. Pure movie magic.', 'Moments that make the world brighter.', 'Golden Hour', '/videos/golden-hour.mp4', '', '0:58', false, true, 3),
  ('vid-4', 'Moments Worth Keeping 🍃', 'Quiet moments, breezy evenings, and simple conversations that meant more than words.', 'Unforgettable evening.', 'November Twilight', '/videos/evening-walk.mp4', '', '0:36', false, true, 4),
  ('vid-5', 'Just a Little Something for You 💖', 'From cute expressions to silly gestures. You make the ordinary feel extraordinary.', 'Never stop being you.', 'A Sunny Day', '/videos/cute-moments.mp4', '', '0:49', false, true, 5),
  ('vid-6', 'Memories That Make Me Smile 🌟', 'A closing reel of memories to remind you how loved and special you are.', 'To many more beautiful years.', 'Memories Reel', '/videos/closing-reel.mp4', '', '1:04', false, true, 6)
ON CONFLICT (id) DO NOTHING;
