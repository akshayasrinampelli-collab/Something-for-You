import fs from 'fs/promises';
import fsSync from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import pg from 'pg';
import { config } from '../config.js';

const VIDEOS_JSON_PATH = path.join(config.dataDir, 'videos.json');

// Ensure upload directory exists
if (!fsSync.existsSync(config.uploadDir)) {
  fsSync.mkdirSync(config.uploadDir, { recursive: true });
}

// 1. Initialize Supabase if credentials are provided
let supabase = null;
if (config.supabaseUrl && config.supabaseKey) {
  try {
    supabase = createClient(config.supabaseUrl, config.supabaseKey);
    console.log('⚡ Supabase Client initialized successfully');
  } catch (err) {
    console.warn('⚠️ Supabase init failed:', err.message);
  }
}

// 2. Initialize PostgreSQL Pool if databaseUrl is provided
let pgPool = null;
if (config.databaseUrl) {
  try {
    pgPool = new pg.Pool({
      connectionString: config.databaseUrl,
      ssl: config.databaseUrl.includes('localhost') ? false : { rejectUnauthorized: false },
    });
    // Auto-create or alter table if needed
    pgPool.query(`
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
    `).catch((e) => console.warn('Could not auto-create pg table:', e.message));
  } catch (err) {
    console.warn('⚠️ PostgreSQL Pool init failed:', err.message);
  }
}

// Helper: Read JSON fallback
async function readVideosJson() {
  try {
    const raw = await fs.readFile(VIDEOS_JSON_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    return [];
  }
}

// Helper: Write JSON fallback atomically
async function writeVideosJson(data) {
  const tmp = `${VIDEOS_JSON_PATH}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), 'utf-8');
  await fs.rename(tmp, VIDEOS_JSON_PATH);
}

// --- Storage Functions ---

export async function uploadToStorage(buffer, originalName, mimeType, folder = 'videos') {
  let ext = path.extname(originalName).toLowerCase();
  if (!ext) {
    ext = mimeType.includes('quicktime')
      ? '.mov'
      : mimeType.includes('webm')
      ? '.webm'
      : mimeType.includes('png')
      ? '.png'
      : mimeType.includes('webp')
      ? '.webp'
      : mimeType.includes('jpeg') || mimeType.includes('jpg')
      ? '.jpg'
      : '.mp4';
  }

  const filename = `${folder}/${Date.now()}-${Math.random().toString(36).substring(2, 8)}${ext}`;

  // If Supabase Storage is configured
  if (supabase) {
    try {
      const { data, error } = await supabase.storage
        .from(config.supabaseBucket)
        .upload(filename, buffer, {
          contentType: mimeType,
          upsert: true,
        });

      if (error) throw error;

      // For private buckets, generate a signed URL (24 hours)
      const { data: signedData, error: signError } = await supabase.storage
        .from(config.supabaseBucket)
        .createSignedUrl(filename, 60 * 60 * 24);

      return {
        storagePath: filename,
        url: signedData?.signedUrl || filename,
        isSupabase: true,
      };
    } catch (err) {
      console.warn('Supabase upload failed, falling back to local file storage:', err.message);
    }
  }

  // Fallback to local protected storage
  const localFileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}${ext}`;
  const localFilePath = path.join(config.uploadDir, localFileName);
  await fs.writeFile(localFilePath, buffer);

  return {
    storagePath: localFileName,
    url: `/api/videos/file/${localFileName}`,
    isSupabase: false,
  };
}

export async function deleteFromStorage(storagePath) {
  if (!storagePath) return;

  if (supabase && storagePath.includes('/')) {
    try {
      await supabase.storage.from(config.supabaseBucket).remove([storagePath]);
      return;
    } catch (err) {
      console.warn('Supabase delete error:', err.message);
    }
  }

  // Local file delete
  try {
    const localPath = path.join(config.uploadDir, path.basename(storagePath));
    if (fsSync.existsSync(localPath)) {
      await fs.unlink(localPath);
    }
  } catch (err) {
    console.warn('Local file delete error:', err.message);
  }
}

// Resolve secure signed or direct URL for playback
export async function resolveVideoUrls(video) {
  const v = { ...video };

  // If stored in Supabase private bucket, refresh signed URL (4 hours)
  if (supabase && v.storage_path && v.storage_path.includes('/')) {
    try {
      const { data } = await supabase.storage
        .from(config.supabaseBucket)
        .createSignedUrl(v.storage_path, 60 * 60 * 4);
      if (data?.signedUrl) {
        v.video_url = data.signedUrl;
      }
    } catch (e) {
      // Keep existing URL
    }
  }

  if (supabase && v.thumbnail_path && v.thumbnail_path.includes('/')) {
    try {
      const { data } = await supabase.storage
        .from(config.supabaseBucket)
        .createSignedUrl(v.thumbnail_path, 60 * 60 * 4);
      if (data?.signedUrl) {
        v.thumbnail_url = data.signedUrl;
      }
    } catch (e) {
      // Keep existing URL
    }
  }

  return v;
}

// --- Database Operations ---

export async function getAllVideos(onlyPublished = false) {
  // Try Postgres if configured
  if (pgPool) {
    try {
      const query = onlyPublished
        ? 'SELECT * FROM videos WHERE is_published = true ORDER BY display_order ASC, created_at DESC'
        : 'SELECT * FROM videos ORDER BY display_order ASC, created_at DESC';
      const res = await pgPool.query(query);
      const list = await Promise.all(res.rows.map(resolveVideoUrls));
      return list;
    } catch (err) {
      console.warn('Postgres query failed, falling back to JSON:', err.message);
    }
  }

  // Fallback: Read JSON
  let videos = await readVideosJson();
  if (onlyPublished) {
    videos = videos.filter((v) => v.is_published !== false);
  }
  videos.sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
  return await Promise.all(videos.map(resolveVideoUrls));
}

export async function getVideoById(id) {
  if (pgPool) {
    try {
      const res = await pgPool.query('SELECT * FROM videos WHERE id = $1', [id]);
      if (res.rows.length > 0) {
        return await resolveVideoUrls(res.rows[0]);
      }
      return null;
    } catch (err) {
      console.warn('Postgres get by id error:', err.message);
    }
  }

  const videos = await readVideosJson();
  const v = videos.find((x) => x.id === id);
  return v ? await resolveVideoUrls(v) : null;
}

export async function createVideo(video) {
  const newVideo = {
    id: video.id || 'vid_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
    title: (video.title || 'Untitled Memory').trim(),
    description: (video.description || '').trim(),
    caption: (video.caption || '').trim(),
    video_date: (video.video_date || '').trim(),
    video_url: video.video_url || '',
    storage_path: video.storage_path || null,
    thumbnail_url: video.thumbnail_url || '',
    thumbnail_path: video.thumbnail_path || null,
    duration: video.duration || '0:00',
    mime_type: video.mime_type || 'video/mp4',
    size_bytes: video.size_bytes || 0,
    is_featured: !!video.is_featured,
    is_published: video.is_published !== false,
    display_order: Number(video.display_order) || 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  // If this new video is featured, unfeature others
  if (newVideo.is_featured) {
    await unsetFeaturedExcept(newVideo.id);
  }

  // Try Postgres
  if (pgPool) {
    try {
      await pgPool.query(
        `INSERT INTO videos (
          id, title, description, caption, video_date, video_url, storage_path,
          thumbnail_url, thumbnail_path, duration, mime_type, size_bytes,
          is_featured, is_published, display_order, created_at, updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)`,
        [
          newVideo.id,
          newVideo.title,
          newVideo.description,
          newVideo.caption,
          newVideo.video_date,
          newVideo.video_url,
          newVideo.storage_path,
          newVideo.thumbnail_url,
          newVideo.thumbnail_path,
          newVideo.duration,
          newVideo.mime_type,
          newVideo.size_bytes,
          newVideo.is_featured,
          newVideo.is_published,
          newVideo.display_order,
          newVideo.created_at,
          newVideo.updated_at,
        ]
      );
      return newVideo;
    } catch (err) {
      console.warn('Postgres insert failed, saving to JSON:', err.message);
    }
  }

  // JSON fallback
  const videos = await readVideosJson();
  if (newVideo.is_featured) {
    videos.forEach((x) => (x.is_featured = false));
  }
  videos.push(newVideo);
  await writeVideosJson(videos);
  return newVideo;
}

export async function updateVideo(id, updates) {
  const current = await getVideoById(id);
  if (!current) return null;

  const updated = {
    ...current,
    ...updates,
    updated_at: new Date().toISOString(),
  };

  if (updates.is_featured) {
    await unsetFeaturedExcept(id);
  }

  if (pgPool) {
    try {
      await pgPool.query(
        `UPDATE videos SET
          title = $1, description = $2, caption = $3, video_date = $4,
          video_url = $5, storage_path = $6, thumbnail_url = $7,
          thumbnail_path = $8, duration = $9, mime_type = $10,
          size_bytes = $11, is_featured = $12, is_published = $13,
          display_order = $14, updated_at = $15
        WHERE id = $16`,
        [
          updated.title,
          updated.description,
          updated.caption,
          updated.video_date,
          updated.video_url,
          updated.storage_path,
          updated.thumbnail_url,
          updated.thumbnail_path,
          updated.duration,
          updated.mime_type,
          updated.size_bytes,
          updated.is_featured,
          updated.is_published,
          updated.display_order,
          updated.updated_at,
          id,
        ]
      );
      return updated;
    } catch (err) {
      console.warn('Postgres update failed:', err.message);
    }
  }

  // JSON fallback
  const videos = await readVideosJson();
  const idx = videos.findIndex((x) => x.id === id);
  if (idx !== -1) {
    if (updates.is_featured) {
      videos.forEach((x) => (x.is_featured = false));
    }
    videos[idx] = updated;
    await writeVideosJson(videos);
  }
  return updated;
}

export async function deleteVideo(id) {
  const video = await getVideoById(id);
  if (!video) return false;

  // Delete files from storage
  if (video.storage_path) await deleteFromStorage(video.storage_path);
  if (video.thumbnail_path) await deleteFromStorage(video.thumbnail_path);

  if (pgPool) {
    try {
      await pgPool.query('DELETE FROM videos WHERE id = $1', [id]);
      return true;
    } catch (err) {
      console.warn('Postgres delete error:', err.message);
    }
  }

  const videos = await readVideosJson();
  const filtered = videos.filter((x) => x.id !== id);
  await writeVideosJson(filtered);
  return true;
}

export async function setFeatured(id) {
  return await updateVideo(id, { is_featured: true });
}

export async function togglePublish(id) {
  const current = await getVideoById(id);
  if (!current) return null;
  return await updateVideo(id, { is_published: !current.is_published });
}

export async function reorderVideos(orderedIds) {
  if (pgPool) {
    try {
      for (let i = 0; i < orderedIds.length; i++) {
        await pgPool.query('UPDATE videos SET display_order = $1 WHERE id = $2', [
          i + 1,
          orderedIds[i],
        ]);
      }
      return true;
    } catch (err) {
      console.warn('Postgres reorder error:', err.message);
    }
  }

  const videos = await readVideosJson();
  orderedIds.forEach((id, idx) => {
    const v = videos.find((x) => x.id === id);
    if (v) v.display_order = idx + 1;
  });
  videos.sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
  await writeVideosJson(videos);
  return true;
}

async function unsetFeaturedExcept(exceptId) {
  if (pgPool) {
    try {
      await pgPool.query('UPDATE videos SET is_featured = false WHERE id != $1', [exceptId]);
    } catch (e) {
      // Fallback
    }
  }
}
