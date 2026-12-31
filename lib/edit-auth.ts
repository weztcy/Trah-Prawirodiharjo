import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { familyEditPassword, supabaseServiceRoleKey } from "@/lib/supabase/env";

export const EDIT_SESSION_COOKIE = "trah_editor_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

function secret() {
  return process.env.FAMILY_EDIT_SECRET ?? supabaseServiceRoleKey ?? familyEditPassword ?? "";
}

function signature(value: string) {
  return createHmac("sha256", secret()).update(value).digest("hex");
}

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

export function verifyEditorPassword(password: string) {
  if (!familyEditPassword || !password) return false;
  return safeEqual(password, familyEditPassword);
}

export function createEditorSession() {
  const issuedAt = Math.floor(Date.now() / 1000).toString();
  return `${issuedAt}.${signature(issuedAt)}`;
}

export function isEditorSessionValid(value?: string) {
  if (!value || !secret()) return false;
  const [issuedAt, signedValue] = value.split(".");
  if (!issuedAt || !signedValue || !/^\d+$/.test(issuedAt)) return false;
  const age = Math.floor(Date.now() / 1000) - Number(issuedAt);
  return age >= 0 && age <= SESSION_MAX_AGE && safeEqual(signature(issuedAt), signedValue);
}

export async function hasEditorSession() {
  const cookieStore = await cookies();
  return isEditorSessionValid(cookieStore.get(EDIT_SESSION_COOKIE)?.value);
}

export const editorSessionMaxAge = SESSION_MAX_AGE;
