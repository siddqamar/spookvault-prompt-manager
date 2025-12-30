import { createClient } from '@supabase/supabase-js';

// ------------------------------------------------------------------
// CONFIGURATION:
// Since you are in an online environment, paste your Supabase keys 
// directly inside the quotes below.
// ------------------------------------------------------------------

const SUPABASE_URL: string = 'https://abcd.supabase.co';
const SUPABASE_ANON_KEY: string = 'abc.cd.efg';

// Check if the user has updated the placeholder values
const isConfigured = 
  SUPABASE_URL !== 'INSERT_YOUR_PROJECT_URL_HERE' && 
  SUPABASE_ANON_KEY !== 'INSERT_YOUR_ANON_KEY_HERE';

// Only create the client if configured, otherwise export null
// This allows App.tsx to show a "Setup Required" screen instead of crashing
export const supabase = isConfigured 
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) 
  : null;