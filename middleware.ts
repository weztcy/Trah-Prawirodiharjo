import { NextResponse, type NextRequest } from "next/server";

const editorSessionCookie = "trah_editor_session";

export function middleware(request: NextRequest) {
  const editorRoute = ["/dashboard", "/riwayat"].some((path) => request.nextUrl.pathname.startsWith(path));
  if (editorRoute && !request.cookies.has(editorSessionCookie)) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth";
    url.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/dashboard/:path*", "/riwayat/:path*"] };
