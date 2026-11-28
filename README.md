# A Little World Made Just for Chinnayaa 💗

A beautiful, full-stack birthday surprise application with secure server-side authentication, protected secrets, interactive guesses, a guestbook for replies, a dedicated **Video Memories Gallery 🎬**, and a live Creator Admin Studio.

---

## 🚀 Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start Development (Frontend + Backend concurrently):**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5001`
   - Requests to `/api` are automatically proxied from Vite to the Express backend.

3. **Run API & Video Test Suite:**
   ```bash
   npm test
   ```

4. **Production Build & Single-Port Server:**
   ```bash
   npm run build
   npm start
   ```
   In production, the Express backend serves both the API and the optimized static client from `dist/` on port `5001`.

---

## 🔑 Passwords & Roles

| Role | Default Password | What They Can Do |
|------|------------------|-------------------|
| **Chinnayaa (User)** | `mylittlesecret` | Unlocks the surprise world, watches video memories in cinematic theater, plays song, reads letter, views memories, submits secret guesses on who made the site, and posts replies/notes. |
| **Creator (Admin)** | `admin123` | Accesses the **Creator Studio**: uploads & manages video memories, views all secret guesses submitted by Chinnayaa, manages guestbook notes, edits the letter/clues/photos/song in real-time, and updates passwords. |

*Note: You can change default passwords in `.env` or directly inside the Admin Panel UI under the "Passwords & Access" tab.*

---

## 🎬 Video Memories Gallery Feature

- **Main Section**: *"Some Moments Deserve to Be Remembered Forever... 🎬"*
  - Subtitle: *"Every little moment has a story, and some memories deserve to stay a little longer."*
- **Featured Birthday Reel**: *"A Little Something Special for You 💗"*
  - Highlights one hero birthday video selected by the admin with an introductory message and gold/pink cinematic frame.
- **Responsive Gallery Grid**:
  - Displays video memory cards across mobile, tablet, and desktop.
  - Custom thumbnails with lazy-loading, duration badges, date tags, titles, and captions.
- **Custom Interactive Video Player**:
  - Luxury cinematic modal player with custom controls:
    - Play / Pause (click video or button, Spacebar shortcut)
    - Interactive seekbar with hover time
    - Volume slider & Mute toggle (`M` shortcut)
    - Fullscreen toggle (`F` shortcut)
    - Current time & total duration
    - Esc shortcut to exit
  - **No autoplay with sound**: Videos only play with sound on user interaction.
  - Graceful fallback for missing or unsupported files.

---

## 🗄️ PostgreSQL & Supabase Storage Integration

- **PostgreSQL**: Video metadata (id, title, description, caption, video_date, duration, storage_path, thumbnail_path, is_featured, is_published, display_order) is stored in PostgreSQL.
  - A ready-to-run migration file is provided at: `server/data/supabase_schema.sql`.
- **Supabase Storage**: Video files (MP4, WebM, MOV) and thumbnails (JPEG, PNG, WebP) are uploaded to a private Supabase Storage bucket (`videos`).
  - Signed URLs (with 4-hour expiration) are generated dynamically for authenticated visitors.
- **Graceful Local Fallback**: If Supabase credentials are not yet entered in `.env`, the application automatically and safely uses local protected storage in `server/data/uploads/` and `server/data/videos.json`, so the feature works out of the box immediately without blocking development!

### Configuration in `.env`

```env
PORT=5001
USER_PASSWORD=mylittlesecret
ADMIN_PASSWORD=admin123
JWT_SECRET=your-secret-key-here

# Supabase & PostgreSQL (Optional for local dev, recommended for production)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
SUPABASE_STORAGE_BUCKET=videos
DATABASE_URL=postgresql://postgres:yourpassword@db.your-project.supabase.co:5432/postgres
```

---

## 🛠️ Video Management Endpoints

- `GET /api/videos` - Protected: List all published videos (or all if admin).
- `GET /api/videos/file/:filename` - Protected: Streams video files with HTTP 206 partial content support for smooth seeking.
- `POST /api/videos/upload` - Admin: Upload new video (MP4/WebM/MOV up to 100MB) with optional custom thumbnail.
- `PUT /api/videos/:id` - Admin: Edit video title, caption, description, date, and duration.
- `POST /api/videos/:id/replace` - Admin: Replace video file or thumbnail image.
- `PUT /api/videos/:id/featured` - Admin: Set video as the Featured Birthday Reel.
- `PUT /api/videos/:id/publish` - Admin: Toggle published / draft status.
- `PUT /api/videos/reorder/list` - Admin: Reorder display sequence.
- `DELETE /api/videos/:id` - Admin: Delete video and remove storage files.
