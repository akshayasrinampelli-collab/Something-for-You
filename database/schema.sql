-- ==============================================================================
-- PROJECT: A LITTLE WORLD MADE JUST FOR CHINNAYAA ❤️
-- PostgreSQL / Supabase Database Schema
-- ==============================================================================

-- 1. Photos Table
CREATE TABLE IF NOT EXISTS photos (
  id VARCHAR(64) PRIMARY KEY,
  image_url TEXT NOT NULL,
  storage_path TEXT,
  title VARCHAR(255) DEFAULT '',
  caption TEXT DEFAULT '',
  display_order INT DEFAULT 0,
  is_published BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_photos_display_order ON photos (display_order ASC, created_at DESC);

-- 2. Birthday Content Table (Key-Value Store for all website text & sections)
CREATE TABLE IF NOT EXISTS birthday_content (
  id VARCHAR(64) PRIMARY KEY,
  content_key VARCHAR(128) UNIQUE NOT NULL,
  content_value TEXT NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Admin Users Table
CREATE TABLE IF NOT EXISTS admin_users (
  id VARCHAR(64) PRIMARY KEY,
  username VARCHAR(64) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Initial Seed Content
INSERT INTO birthday_content (id, content_key, content_value)
VALUES
  ('c-1', 'login_heading', 'A Little Surprise for You, Chinnayaa ❤️'),
  ('c-2', 'login_subtitle', 'Someone who loves you more than words can explain has created something special for you.'),
  ('c-3', 'welcome_heading', 'Happiest Birthday, My Chinnayaa! 🎂❤️'),
  ('c-4', 'welcome_message', 'Today is all about you. A little world filled with memories, love, smiles and everything I wish I could tell you every day.'),
  ('c-5', 'gallery_heading', 'Our Little Moments, My Favourite Memories ✨'),
  ('c-6', 'gallery_subtitle', 'Every picture holds a moment, and every moment reminds me how lucky I am to have you.'),
  ('c-7', 'letter_heading', 'A Little Something From My Heart 💗'),
  ('c-8', 'letter_greeting', 'To My Favourite Person, Chinnayaa ❤️'),
  ('c-9', 'letter_signature', 'With all my love,\nYour Girl ❤️'),
  ('c-10', 'letter_body', 'Happy Birthday, my love!\n\nI don''t think words will ever be enough to explain how much you mean to me. You are not just someone who came into my life; you have become such a beautiful part of it. You are my happiness, my comfort, my favourite person, and someone I never get tired of loving.\n\nIf there is one thing I wish for, it is to spend more time with you. Not necessarily doing something special or going somewhere fancy. Even the simplest moments with you mean everything to me. Talking about random things, laughing together, sharing little stories about our day, or simply being beside you — these are the moments I treasure the most.\n\nSometimes, I wish our schedules were a little kinder to us. Your office responsibilities and my college life keep us occupied, and somewhere between all these busy days, we end up missing so many moments together. I know you have your responsibilities, dreams and things to take care of. I genuinely try to understand that, and I never want you to feel that you have to choose between your responsibilities and me.\n\nBut, my love, sometimes I miss you more than I know how to explain. Sometimes I wish you could understand that even a little time from you can make my entire day better. A small message, a little conversation, an unexpected call, or just knowing that you are thinking about me means so much.\n\nI don''t need all your time. I just want to feel that, even in the middle of your busiest days, there is a little space for us. I want us to make memories, share our days, celebrate little things and never let the distance between our schedules become distance between our hearts.\n\nI may not always express my feelings perfectly. Sometimes I get emotional, sometimes I miss you too much, and sometimes I wish things could be different. Please understand that it is never because I don''t appreciate what you do. It is simply because I love being with you, and I miss the person who makes even ordinary days feel special.\n\nOn your birthday, I wish you endless happiness, success in everything you dream of, good health, peace and all the beautiful things life can offer. I hope you always keep smiling, keep growing and never lose the wonderful person you are.\n\nAnd one little wish from my heart: may we always find our way back to each other, no matter how busy life gets. May we make more time, create more memories, understand each other better and keep choosing each other through every little difficulty.\n\nThank you for being you. Thank you for being my favourite notification, my happiest thought and one of the most beautiful parts of my life.\n\nI love you more than these words could ever say. ❤️\n\nHappy Birthday, Chinnayaa. You will always have a very special place in my heart.'),
  ('c-11', 'final_heading', 'One Last Little Wish for You ❤️'),
  ('c-12', 'final_message', 'May your days always be filled with happiness, your heart with peace, and your life with beautiful moments.\n\nI hope all your dreams slowly turn into reality. I hope you find reasons to smile even on difficult days, and I hope you never forget how special you are.\n\nNo matter how busy life gets, I hope we always find little moments for each other. More conversations, more laughter, more memories, more hugs and countless reasons to smile together.\n\nKeep shining, keep growing, and keep being the wonderful person you are.\n\nHappy Birthday, Chinnayaa! ❤️'),
  ('c-13', 'final_closing', 'Made with endless love, a thousand thoughts, and one very special person in mind. ❤️')
ON CONFLICT (content_key) DO NOTHING;

