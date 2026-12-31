export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export function requireSupabaseEnv() {
  if (!supabaseUrl || !supabaseAnonKey) throw new Error("Supabase belum dikonfigurasi. Jalankan aplikasi dalam mode demo atau isi .env.local.");
  return { url: supabaseUrl, anonKey: supabaseAnonKey };
}

