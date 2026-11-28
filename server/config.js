import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from project root
dotenv.config({ path: path.resolve(__dirname, '../.env') });

export const config = {
  port: process.env.PORT || 5001,
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET || 'chinnayaa-birthday-default-secret-key-2026',
  defaultUserPassword: process.env.USER_PASSWORD || 'mylittlesecret',
  defaultAdminPassword: process.env.ADMIN_PASSWORD || 'admin123',
  defaultPasswordHint: process.env.PASSWORD_HINT || 'Only someone special knows the way in.',
  supabaseUrl: process.env.SUPABASE_URL || '',
  supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY || '',
  supabaseBucket: process.env.SUPABASE_STORAGE_BUCKET || 'videos',
  databaseUrl: process.env.DATABASE_URL || '',
  dataDir: path.resolve(__dirname, 'data'),
  uploadDir: path.resolve(__dirname, 'data/uploads'),
  rootDir: path.resolve(__dirname, '..'),
};
