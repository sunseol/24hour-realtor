import type { ReactNode } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Call02Icon, Location01Icon } from "@hugeicons/core-free-icons";
import { isVerifiedOffice, type SiteContent } from "@/lib/content";

export function PhoneLink({ site, className = "" }: { site: SiteContent; className?: string }) {
  if (!isVerifiedOffice(site)) return null;
  return <a className={className} href={`tel:${site.phone.replace(/[^+\d]/g, "")}`}>
    <HugeiconsIcon icon={Call02Icon} size={21} strokeWidth={1.8} aria-hidden="true" />
    전화하기 <span className="office-phone-number">{site.phone}</span>
  </a>;
}

export function OfficeShell({ site, children }: { site: SiteContent; children: ReactNode }) {
  const verified = isVerifiedOffice(site);
  if (!verified) return <div className="office-site office-pending">
    <main id="main-content" className="office-container office-pending-content">
      <span className="office-wordmark">24부동산</span>
      <h1>사무소 정보 확인 중</h1>
      <p>등록정보와 연락처를 확인하고 있습니다. 확인 전에는 매물·전화·위치 안내를 제공하지 않습니다.</p>
    </main>
  </div>;
  return <div className="office-site">
    <a className="office-skip-link" href="#main-content">본문으로 건너뛰기</a>
    <header className="office-header">
      <div className="office-container office-header-inner">
        <a className="office-wordmark" href="/">{verified ? site.officeName : "24부동산"}<span>동네 중개사무소</span></a>
        <nav aria-label="주요 메뉴" className="office-nav">
          <a href="/listings">매물</a>
          <a href="/directions">오시는 길</a>
          <a href="/about">사무소 소개</a>
        </nav>
        <PhoneLink site={site} className="office-header-call" />
      </div>
    </header>
    {children}
    <footer className="office-footer">
      <div className="office-container office-footer-inner">
        <div><strong>{verified ? site.officeName : "24부동산"}</strong><p>{verified ? `${site.agentName} · 등록번호 ${site.license}` : "사무소 등록정보 확인 중"}</p></div>
        {verified && <address>{site.address}<br />{site.phone}{site.hours && ` · ${site.hours}`}</address>}
        <a href="/directions"><HugeiconsIcon icon={Location01Icon} size={18} aria-hidden="true" /> 오시는 길</a>
      </div>
    </footer>
    <PhoneLink site={site} className="office-fixed-call" />
  </div>;
}
