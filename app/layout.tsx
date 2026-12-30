import type { Metadata } from "next";
import { getSite, isVerifiedOffice } from "@/lib/content";
import { Inter_Tight } from "next/font/google";
import "./globals.css";
import "./office.css";

const interTight = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-inter",
});

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const verified = isVerifiedOffice(site);
  return {
    title: verified ? `${site.officeName} | 동네 중개사무소` : "사무소 정보 확인 중",
    description: verified
      ? "사무소와 매물 정보를 확인하고 전화 또는 방문으로 상담하세요."
      : "사무소 등록정보와 연락처를 확인 중입니다.",
    robots: verified ? undefined : { index: false, follow: false },
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className={interTight.variable}>
        {/* Noto Sans KR — 런타임 로딩 (한글 유니코드레인지 슬라이스 포함) */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700&family=Noto+Serif+KR:wght@400;500&display=swap"
          rel="stylesheet"
        />
        {children}
      </body>
    </html>
  );
}
