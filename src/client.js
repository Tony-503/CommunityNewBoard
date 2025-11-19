import { createClient } from '@supabase/supabase-js'

// Read env vars (Vite preferred). Fall back to CRA-style REACT_APP_* if available.
const URL =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_URL
    ? import.meta.env.VITE_SUPABASE_URL
    : process.env.REACT_APP_SUPABASE_URL

const API_KEY =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_ANON_KEY
    ? import.meta.env.VITE_SUPABASE_ANON_KEY
    : process.env.REACT_APP_SUPABASE_ANON_KEY

if (!URL || !API_KEY) {
  console.error(
    'Missing Supabase env variables. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (or REACT_APP_ equivalents) to your .env at project root'
  )
}

export const supabase = createClient(URL, API_KEY)