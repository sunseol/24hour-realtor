import { NextResponse, type NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  if (req.nextUrl.pathname.startsWith("/images/") || req.nextUrl.pathname.startsWith("/img/")) {
    return new NextResponse("Previously public listing images are no longer available.", {
      status: 410,
      headers: { "Cache-Control": "private, no-store, max-age=0" },
    });
  }
  if (process.env.NODE_ENV === "production" && !process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG) {
    return new NextResponse("관리 화면은 GitHub 연결 후 사용할 수 있습니다.", { status: 503 });
  }
  return NextResponse.next();
}

export const config = { matcher: ["/keystatic/:path*", "/api/keystatic/:path*", "/images/:path*", "/img/:path*"] };
