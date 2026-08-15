import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://srdogsticxmlnbehiswe.supabase.co'
const supabaseAnonKey = 'sb_publishable_jXznTsDJKv4yCLzZnwQ2Lg_C4dWUzju'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)