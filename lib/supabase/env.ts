export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
export const familyEditPassword = process.env.FAMILY_EDIT_PASSWORD;
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
export const isEditorAuthConfigured = Boolean(familyEditPassword);

export function requireSupabaseEnv() {
  if (!supabaseUrl || !supabaseAnonKey) throw new Error("Supabase belum dikonfigurasi. Isi environment production terlebih dahulu.");
  return { url: supabaseUrl, anonKey: supabaseAnonKey };
}

export function requireSupabaseServiceRoleEnv() {
  if (!supabaseUrl || !supabaseServiceRoleKey) throw new Error("Supabase service role belum dikonfigurasi di server.");
  return { url: supabaseUrl, serviceRoleKey: supabaseServiceRoleKey };
}
