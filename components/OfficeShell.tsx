import type { ReactNode } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Call02Icon, Location01Icon } from "@hugeicons/core-free-icons";
import { isVerifiedOffice, type SiteContent } from "@/lib/content";

export const officeHref = (path: string, demo: boolean) => `${path}${demo ? "?demo=1" : ""}`;

export function PhoneLink({ site, className = "" }: { site: SiteContent; className?: string }) {
  if (!isVerifiedOffice(site)) return null;
  return <a className={className} href={`tel:${site.phone.replace(/[^+\d]/g, "")}`}>
    <HugeiconsIcon icon={Call02Icon} size={21} strokeWidth={1.8} aria-hidden="true" />
    전화하기 <span className="office-phone-number">{site.phone}</span>
  </a>;
}

export function OfficeShell({ site, demo, children }: { site: SiteContent; demo: boolean; children: ReactNode }) {
  const verified = isVerifiedOffice(site);
  return <div className="office-site">
    <header className="office-header">
      <div className="office-container office-header-inner">
        <a className="office-wordmark" href={officeHref("/", demo)}>{verified ? site.officeName : "24부동산"}<span>동네 중개사무소</span></a>
        <nav aria-label="주요 메뉴" className="office-nav">
          <a href={officeHref("/listings", demo)}>매물</a>
          <a href={officeHref("/directions", demo)}>오시는 길</a>
          <a href={officeHref("/about", demo)}>사무소 소개</a>
        </nav>
        <PhoneLink site={site} className="office-header-call" />
      </div>
    </header>
    {demo && <div className="office-demo" role="status"><div className="office-container">시연용 샘플 매물입니다. 실제 거래 가능한 매물이 아닙니다.</div></div>}
    {!verified && <div className="office-unverified" role="status"><div className="office-container">사무소 등록정보와 연락처 확인 전입니다. 실제 영업 안내로 사용하지 마세요.</div></div>}
    {children}
    <footer className="office-footer">
      <div className="office-container office-footer-inner">
        <div><strong>{verified ? site.officeName : "24부동산"}</strong><p>{verified ? `${site.agentName} · 등록번호 ${site.license}` : "사무소 등록정보 확인 중"}</p></div>
        {verified && <address>{site.address}<br />{site.phone}{site.hours && ` · ${site.hours}`}</address>}
        <a href={officeHref("/directions", demo)}><HugeiconsIcon icon={Location01Icon} size={18} aria-hidden="true" /> 오시는 길</a>
      </div>
    </footer>
    <PhoneLink site={site} className="office-fixed-call" />
  </div>;
}
