import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { requireSupabaseEnv, requireSupabaseServiceRoleEnv } from "./env";

export async function createSupabaseServerClient() {
  const { url, anonKey } = requireSupabaseEnv();
  const cookieStore = await cookies();
  return createServerClient(url, anonKey, { cookies: { getAll: () => cookieStore.getAll(), setAll: (values: { name: string; value: string; options?: Parameters<typeof cookieStore.set>[2] }[]) => { try { values.forEach(({ name, value, options }) => cookieStore.set(name, value, options)); } catch { /* Server Components cannot set cookies. */ } } } });
}

export function createSupabaseServiceRoleClient() {
  const { url, serviceRoleKey } = requireSupabaseServiceRoleEnv();
  return createClient(url, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } });
}
