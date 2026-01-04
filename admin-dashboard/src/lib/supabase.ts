import { createClient } from '@supabase/supabase-js'

// Replace with your Supabase credentials
const SUPABASE_URL = 'YOUR_SUPABASE_URL'
const SUPABASE_SERVICE_KEY = 'YOUR_SUPABASE_SERVICE_ROLE_KEY' // Use service role key for admin access

export const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

