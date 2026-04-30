import { createClient } from '@supabase/supabase-js';

// ============================================
// ENVIRONMENT VARIABLES
// ============================================
// These are read from process.env which Expo automatically loads from .env files
//
// Get these from: https://supabase.com/dashboard → Your Project → Settings → API

// Try multiple env var formats for compatibility
const supabaseUrl = 
  process.env.EXPO_PUBLIC_SUPABASE_URL ||
  process.env.SUPABASE_URL ||
  (process.env.SUPABASEPROJECTID 
    ? `https://${process.env.SUPABASEPROJECTID}.supabase.co`
    : 'https://your-project.supabase.co');

const supabaseAnonKey = 
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.SUPABASEANONPUBLICKEY || 
  'your-anon-key';

// ============================================
// SUPABASE CLIENT
// ============================================

/**
 * Supabase Client for React Native / Expo
 * 
 * Features:
 * - Auto-refreshes auth tokens
 * - Persists sessions
 * - Supports Realtime subscriptions
 * - Handles offline gracefully
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false, // false for mobile apps
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

// ============================================
// EXPORT DEFAULT
// ============================================

export default supabase;