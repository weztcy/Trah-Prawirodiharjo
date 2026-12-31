import { NextResponse } from "next/server";
import { createEditorSession, editorSessionMaxAge, EDIT_SESSION_COOKIE, verifyEditorPassword } from "@/lib/edit-auth";
import { isEditorAuthConfigured } from "@/lib/supabase/env";

export async function POST(request: Request) {
  if (!isEditorAuthConfigured) return NextResponse.json({ error: "Password editor belum dikonfigurasi di server." }, { status: 503 });
  const body = await request.json().catch(() => ({})) as { password?: string };
  if (!verifyEditorPassword(body.password ?? "")) return NextResponse.json({ error: "Password editor salah." }, { status: 401 });
  const response = NextResponse.json({ ok: true });
  response.cookies.set(EDIT_SESSION_COOKIE, createEditorSession(), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: editorSessionMaxAge, path: "/" });
  return response;
}
