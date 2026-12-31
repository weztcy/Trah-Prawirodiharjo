import { NextResponse } from "next/server";
import { hasEditorSession } from "@/lib/edit-auth";

export async function GET() {
  return NextResponse.json({ canEdit: await hasEditorSession() }, { headers: { "Cache-Control": "no-store" } });
}
