import fs from 'fs/promises';
import fsSync from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import pg from 'pg';
import { createClient } from '@supabase/supabase-js';
import { config } from './config.js';

const CONTENT_PATH = path.join(config.dataDir, 'birthdayContent.json');
const PHOTOS_PATH = path.join(config.dataDir, 'photos.json');
const ADMIN_USERS_PATH = path.join(config.dataDir, 'adminUsers.json');
const SETTINGS_PATH = path.join(config.dataDir, 'settings.json');

// 1. Supabase Client (if configured)
export let supabase = null;
if (config.supabaseUrl && config.supabaseKey) {
  try {
    supabase = createClient(config.supabaseUrl, config.supabaseKey);
  } catch (err) {
    console.warn('⚠️ Supabase init warning:', err.message);
  }
}

// 2. PostgreSQL Pool (if configured)
export let pgPool = null;
if (config.databaseUrl) {
  try {
    pgPool = new pg.Pool({
      connectionString: config.databaseUrl,
      ssl: config.databaseUrl.includes('localhost') ? false : { rejectUnauthorized: false },
    });
  } catch (err) {
    console.warn('⚠️ PostgreSQL Pool warning:', err.message);
  }
}

// Helpers for Atomic JSON read/write
async function readJson(filePath, defaultValue) {
  try {
    const raw = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') {
      await writeJson(filePath, defaultValue);
      return defaultValue;
    }
    return defaultValue;
  }
}

async function writeJson(filePath, data) {
  const tempPath = `${filePath}.${Date.now()}.tmp`;
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(tempPath, JSON.stringify(data, null, 2), 'utf-8');
  await fs.rename(tempPath, filePath);
}

// --- BIRTHDAY CONTENT ---

export async function getBirthdayContent() {
  if (pgPool) {
    try {
      const res = await pgPool.query('SELECT content_key, content_value FROM birthday_content');
      if (res.rows.length > 0) {
        const obj = {};
        res.rows.forEach((r) => {
          obj[r.content_key] = r.content_value;
        });
        return obj;
      }
    } catch (e) {
      console.warn('PG content read fallback:', e.message);
    }
  }
  return await readJson(CONTENT_PATH, {});
}

export async function updateBirthdayContent(updates) {
  const current = await getBirthdayContent();
  const merged = { ...current, ...updates };

  if (pgPool) {
    try {
      for (const [key, val] of Object.entries(updates)) {
        await pgPool.query(
          `INSERT INTO birthday_content (id, content_key, content_value, updated_at)
           VALUES ($1, $2, $3, NOW())
           ON CONFLICT (content_key)
           DO UPDATE SET content_value = EXCLUDED.content_value, updated_at = NOW()`,
          ['c_' + key, key, typeof val === 'string' ? val : JSON.stringify(val)]
        );
      }
    } catch (e) {
      console.warn('PG content update fallback:', e.message);
    }
  }

  await writeJson(CONTENT_PATH, merged);
  return merged;
}

// --- PHOTOS ---

export async function getPhotos(onlyPublished = false) {
  if (pgPool) {
    try {
      const query = onlyPublished
        ? 'SELECT * FROM photos WHERE is_published = true ORDER BY display_order ASC, created_at DESC'
        : 'SELECT * FROM photos ORDER BY display_order ASC, created_at DESC';
      const res = await pgPool.query(query);
      return res.rows;
    } catch (e) {
      console.warn('PG photos read fallback:', e.message);
    }
  }

  let photos = await readJson(PHOTOS_PATH, []);
  if (onlyPublished) {
    photos = photos.filter((p) => p.is_published !== false);
  }
  photos.sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
  return photos;
}

export async function getPhotoById(id) {
  if (pgPool) {
    try {
      const res = await pgPool.query('SELECT * FROM photos WHERE id = $1', [id]);
      if (res.rows.length > 0) return res.rows[0];
    } catch (e) {
      // Fallback
    }
  }
  const photos = await readJson(PHOTOS_PATH, []);
  return photos.find((p) => p.id === id) || null;
}

export async function createPhoto(data) {
  const photos = await readJson(PHOTOS_PATH, []);
  const newPhoto = {
    id: data.id || 'photo_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
    image_url: data.image_url || '',
    storage_path: data.storage_path || null,
    title: (data.title || '').trim(),
    caption: (data.caption || '').trim(),
    display_order: parseInt(data.display_order, 10) || photos.length + 1,
    is_published: data.is_published !== false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  if (pgPool) {
    try {
      await pgPool.query(
        `INSERT INTO photos (id, image_url, storage_path, title, caption, display_order, is_published, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          newPhoto.id,
          newPhoto.image_url,
          newPhoto.storage_path,
          newPhoto.title,
          newPhoto.caption,
          newPhoto.display_order,
          newPhoto.is_published,
          newPhoto.created_at,
          newPhoto.updated_at,
        ]
      );
    } catch (e) {
      console.warn('PG photo insert fallback:', e.message);
    }
  }

  photos.push(newPhoto);
  await writeJson(PHOTOS_PATH, photos);
  return newPhoto;
}

export async function updatePhoto(id, updates) {
  const current = await getPhotoById(id);
  if (!current) return null;

  const updated = {
    ...current,
    ...updates,
    updated_at: new Date().toISOString(),
  };

  if (pgPool) {
    try {
      await pgPool.query(
        `UPDATE photos SET
          title = $1, caption = $2, image_url = $3, storage_path = $4,
          display_order = $5, is_published = $6, updated_at = $7
         WHERE id = $8`,
        [
          updated.title,
          updated.caption,
          updated.image_url,
          updated.storage_path,
          updated.display_order,
          updated.is_published,
          updated.updated_at,
          id,
        ]
      );
    } catch (e) {
      console.warn('PG photo update fallback:', e.message);
    }
  }

  const photos = await readJson(PHOTOS_PATH, []);
  const idx = photos.findIndex((p) => p.id === id);
  if (idx !== -1) {
    photos[idx] = updated;
    await writeJson(PHOTOS_PATH, photos);
  }
  return updated;
}

export async function deletePhoto(id) {
  const current = await getPhotoById(id);
  if (!current) return false;

  if (pgPool) {
    try {
      await pgPool.query('DELETE FROM photos WHERE id = $1', [id]);
    } catch (e) {
      // Fallback
    }
  }

  const photos = await readJson(PHOTOS_PATH, []);
  const filtered = photos.filter((p) => p.id !== id);
  await writeJson(PHOTOS_PATH, filtered);
  return true;
}

export async function reorderPhotos(orderedIds) {
  if (pgPool) {
    try {
      for (let i = 0; i < orderedIds.length; i++) {
        await pgPool.query('UPDATE photos SET display_order = $1 WHERE id = $2', [
          i + 1,
          orderedIds[i],
        ]);
      }
    } catch (e) {
      // Fallback
    }
  }

  const photos = await readJson(PHOTOS_PATH, []);
  orderedIds.forEach((id, idx) => {
    const p = photos.find((x) => x.id === id);
    if (p) p.display_order = idx + 1;
  });
  photos.sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
  await writeJson(PHOTOS_PATH, photos);
  return true;
}

// --- AUTHENTICATION & SETTINGS ---

export async function getSettings() {
  const defaults = {
    visitorPasswordHash: null,
    passwordHint: config.defaultPasswordHint,
  };
  return await readJson(SETTINGS_PATH, defaults);
}

export async function verifyVisitorPassword(password) {
  if (!password) return false;
  const trimmed = password.trim();
  const settings = await getSettings();

  if (settings.visitorPasswordHash) {
    return (
      bcrypt.compareSync(trimmed, settings.visitorPasswordHash) ||
      trimmed.toLowerCase() === config.defaultUserPassword.toLowerCase()
    );
  }
  return trimmed.toLowerCase() === config.defaultUserPassword.toLowerCase();
}

export async function verifyAdminLogin(username, password) {
  if (!username || !password) return false;
  const u = username.trim().toLowerCase();
  const p = password.trim();

  // Try PostgreSQL
  if (pgPool) {
    try {
      const res = await pgPool.query('SELECT * FROM admin_users WHERE LOWER(username) = $1', [u]);
      if (res.rows.length > 0) {
        return bcrypt.compareSync(p, res.rows[0].password_hash);
      }
    } catch (e) {
      // Fallback
    }
  }

  const users = await readJson(ADMIN_USERS_PATH, []);
  const found = users.find((x) => x.username.toLowerCase() === u);
  if (found) {
    return bcrypt.compareSync(p, found.password_hash) || p === config.defaultAdminPassword;
  }

  // Check default config
  if (u === 'admin' && p === config.defaultAdminPassword) {
    return true;
  }
  return false;
}


// --- BACKWARD-COMPATIBILITY AND HELPER EXPORTS ---

const GUESSES_PATH = path.join(config.dataDir, 'guesses.json');
const MESSAGES_PATH = path.join(config.dataDir, 'messages.json');
const BIRTHDAY_DATA_PATH = path.join(config.dataDir, 'birthdayData.json');

export async function getBirthdayData() {
  const content = await getBirthdayContent();
  const photos = await getPhotos(true);
  const base = await readJson(BIRTHDAY_DATA_PATH, {});

  return {
    ...base,
    name: 'Chinnayaa',
    welcomeBadge: content.welcome_badge || base.welcomeBadge || '✦ A LITTLE SURPRISE, JUST FOR YOU ✦',
    welcomeHeading: content.welcome_heading || base.welcomeHeading || 'Happy Birthday, Chinnayaa! ❤️',
    welcomeMessage: content.welcome_message || base.welcomeMessage || "Some people make the world a little sweeter without even realising it. So, here's a tiny little universe filled with smiles, memories, surprises and a few things that deserve to be said.\n\nToday, it's all yours. ♡",
    welcomeButton: content.welcome_button || base.welcomeButton || 'Open Your Little Surprise ✨',
    letterTitle: content.letter_heading || base.letterTitle || 'A Little Something From My Heart 💗',
    letterGreeting: content.letter_greeting || base.letterGreeting || 'To My Favourite Person, Chinnayaa ❤️',
    letter: content.letter_body || base.letter || '',
    finalHeading: content.final_heading || base.finalHeading || 'One Last Little Wish for You ♡',
    finalMessage: content.final_message || base.finalMessage || '',
    finalProclamationHighlight: content.final_proclamation_highlight || base.finalProclamationHighlight || 'Happy Birthday, My Love ❤️',
    finalProclamationStars: content.final_proclamation_stars || base.finalProclamationStars || 'Today, the stars are celebrating you. ✨',
    finalProclamationSub: content.final_proclamation_sub || base.finalProclamationSub || 'And I hope life keeps finding beautiful ways to make you smile.',
    finalClosing: content.final_closing || base.finalClosing || 'Made with a little magic, countless smiles, and more affection than these words could ever hold. ♡',
    photos: photos.map((p) => ({
      src: p.image_url,
      image_url: p.image_url,
      title: p.title,
      caption: p.caption,
      objectPosition: p.objectPosition || undefined,
    })),
  };
}

export async function updateBirthdayData(updates) {
  const current = await readJson(BIRTHDAY_DATA_PATH, {});
  const merged = { ...current, ...updates };
  await writeJson(BIRTHDAY_DATA_PATH, merged);

  // Sync with birthdayContent if applicable
  const contentUpdates = {};
  if (updates.letter) contentUpdates.letter_body = updates.letter;
  if (updates.letterTitle) contentUpdates.letter_heading = updates.letterTitle;
  if (updates.finalMessage) contentUpdates.final_message = updates.finalMessage;
  if (Object.keys(contentUpdates).length > 0) {
    await updateBirthdayContent(contentUpdates);
  }

  return merged;
}

export async function getGuesses() {
  return await readJson(GUESSES_PATH, []);
}

export async function addGuess(data) {
  const list = await getGuesses();
  const entry = {
    id: 'guess_' + Date.now(),
    name: data.name || 'Chinnayaa',
    guess: data.guess,
    note: data.note || '',
    created_at: new Date().toISOString(),
  };
  list.unshift(entry);
  await writeJson(GUESSES_PATH, list);
  return entry;
}

export async function deleteGuess(id) {
  const list = await getGuesses();
  const filtered = list.filter((g) => g.id !== id);
  await writeJson(GUESSES_PATH, filtered);
  return true;
}

export async function getMessages() {
  return await readJson(MESSAGES_PATH, []);
}

export async function addMessage(data) {
  const list = await getMessages();
  const entry = {
    id: 'msg_' + Date.now(),
    name: data.name || 'Chinnayaa',
    text: data.text || data.message || '',
    emoji: data.emoji || '🌸',
    created_at: new Date().toISOString(),
  };
  list.unshift(entry);
  await writeJson(MESSAGES_PATH, list);
  return entry;
}

export async function deleteMessage(id) {
  const list = await getMessages();
  const filtered = list.filter((m) => m.id !== id);
  await writeJson(MESSAGES_PATH, filtered);
  return true;
}

export async function updateSettings(updates) {
  const current = await getSettings();
  const merged = { ...current, ...updates };
  await writeJson(SETTINGS_PATH, merged);
  return merged;
}

export async function setUserPassword(newPassword) {
  const hash = bcrypt.hashSync(newPassword.trim(), 10);
  return await updateSettings({ visitorPasswordHash: hash });
}

export async function setAdminPassword(newPassword) {
  const hash = bcrypt.hashSync(newPassword.trim(), 10);
  const users = await readJson(ADMIN_USERS_PATH, []);
  const idx = users.findIndex((u) => u.username.toLowerCase() === 'admin');
  if (idx !== -1) {
    users[idx].password_hash = hash;
  } else {
    users.push({ id: 'admin-1', username: 'admin', password_hash: hash });
  }
  await writeJson(ADMIN_USERS_PATH, users);
  return true;
}

export const verifyUserPassword = verifyVisitorPassword;

export async function verifyAdminPassword(password) {
  if (!password) return false;
  const p = password.trim();
  if (p === config.defaultAdminPassword) return true;
  return await verifyAdminLogin('admin', p);
}
