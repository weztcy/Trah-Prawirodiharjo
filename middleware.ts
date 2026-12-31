import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "@/lib/supabase/env";

export async function middleware(request: NextRequest) {
  if (!isSupabaseConfigured || !supabaseUrl || !supabaseAnonKey) return NextResponse.next();
  const response = NextResponse.next({ request });
  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, { cookies: { getAll: () => request.cookies.getAll(), setAll: (cookies: { name: string; value: string; options?: Parameters<typeof response.cookies.set>[2] }[]) => { cookies.forEach(({ name, value, options }) => { request.cookies.set(name, value); response.cookies.set(name, value, options); }); } } });
  const { data: { user } } = await supabase.auth.getUser();
  const protectedRoute = ["/silsilah", "/anggota", "/riwayat"].some((path) => request.nextUrl.pathname.startsWith(path));
  if (!user && protectedRoute) { const url = request.nextUrl.clone(); url.pathname = "/auth"; url.searchParams.set("next", request.nextUrl.pathname); return NextResponse.redirect(url); }
  return response;
}

export const config = { matcher: ["/silsilah/:path*", "/anggota/:path*", "/riwayat/:path*"] };

