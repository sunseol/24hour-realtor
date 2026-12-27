import { NextResponse, type NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  if (process.env.NODE_ENV === "production" && !process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG) {
    return new NextResponse("관리 화면은 GitHub 연결 후 사용할 수 있습니다.", { status: 503 });
  }
  return NextResponse.next();
}

export const config = { matcher: ["/keystatic/:path*", "/api/keystatic/:path*"] };
