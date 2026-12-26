"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { STATUS_LABEL } from "@/lib/listings";
import type { CMSListing, SiteContent } from "@/lib/content";

const ListingMap = dynamic(() => import("@/components/ListingMap"), { ssr: false });

type Lang = "ko" | "en";

const T = {
  ko: {
    nav1: "지도",
    nav2: "인덱스",
    nav3: "문의",
    cta: "매물 알림 등록",
    intro: "한 사람의 일상에 어울리는 공간을, 충분히 살펴보고 소개합니다. 검증된 매물만 올립니다.",
    eyebrow: "서울의 공간을 더 신중하게",
    imageNote: "공간 이미지 · 매물 사진이 아닙니다",
    viewMap: "매물 살펴보기",
    f1: "거래",
    f2: "분쟁",
    f3: "응답",
    mT: "매물 지도",
    mH: "핀을 눌러 상세 확인",
    emptyI: "공개 매물 준비 중 — 조건 등록 시 가장 먼저 안내",
    idxT: "매물 인덱스",
    th1: "No",
    th2: "위치",
    th3: "전용",
    th4: "금액",
    th5: "상태",
    pT: "4중 검증",
    pH: "4-CHECK",
    checks: ["등기부 등본", "감정가 대조", "관리비 3개년", "개발 계획 확인"],
    bT: "매물 알림",
    bS: "조건에 맞는 매물이 들어오면 가장 먼저 보내드립니다.",
    bBtn: "조건 등록하기 →",
    cLabel: "CONTACT",
    o1: "전화",
    o2: "운영",
    o3: "사무소",
    o4: "등록",
    o5: "공제",
    foot: "© 2026 24부동산 · Photography: Unsplash · Map: © OpenStreetMap contributors",
  },
  en: {
    nav1: "Map",
    nav2: "Index",
    nav3: "Contact",
    cta: "Listing Alerts",
    intro: "Spaces worth living in, selected with care and checked before we share them.",
    eyebrow: "A considered way to find home",
    imageNote: "Editorial image · Not an actual listing",
    viewMap: "Explore listings",
    f1: "Deals",
    f2: "Disputes",
    f3: "Response",
    mT: "Listings Map",
    mH: "Tap a pin for details",
    emptyI: "No public listings yet — register criteria to be first to know",
    idxT: "Property index",
    th1: "No",
    th2: "District",
    th3: "Area",
    th4: "Price",
    th5: "Status",
    pT: "Four Checks",
    pH: "4-CHECK",
    checks: [
      "Registry Copy",
      "Appraisal Match",
      "Dues · 3 Years",
      "Development Plans",
    ],
    bT: "Listing Alerts",
    bS: "When a matching home arrives, you hear it first.",
    bBtn: "Register Criteria →",
    cLabel: "CONTACT",
    o1: "Phone",
    o2: "Hours",
    o3: "Office",
    o4: "License",
    o5: "Insured",
    foot: "© 2026 24 Estate · Photography: Unsplash · Map: © OpenStreetMap contributors",
  },
} as const;

const ICONS = [
  <svg key="i0" viewBox="0 0 32 32" fill="none" stroke="currentColor">
    <path d="M8 3h12l4 4v22H8z" />
    <path d="M20 3v4h4" />
    <path d="M12 14h8M12 18h8" />
    <circle cx="12.5" cy="24" r="1.6" />
  </svg>,
  <svg key="i1" viewBox="0 0 32 32" fill="none" stroke="currentColor">
    <path d="M5 29V4" />
    <path d="M5 29h24" />
    <path d="M9 22l5-6 4 3 6-8" />
  </svg>,
  <svg key="i2" viewBox="0 0 32 32" fill="none" stroke="currentColor">
    <path d="M8 4h16v25l-2.7-1.8L18.6 29l-2.6-1.8L13.4 29l-2.7-1.8L8 29z" />
    <path d="M12 11h8M12 15.5h8M12 20h5" />
  </svg>,
  <svg key="i3" viewBox="0 0 32 32" fill="none" stroke="currentColor">
    <rect x="5" y="5" width="22" height="22" />
    <path d="M5 14h22M14 5v22" />
    <circle cx="20.5" cy="19.5" r="2.2" />
  </svg>,
];

export default function MainPage({
  listings,
  site,
}: {
  listings: CMSListing[];
  site: SiteContent;
}) {
  const [lang, setLang] = useState<Lang>("ko");
  const t = T[lang];
  const [openId, setOpenId] = useState<string | null>(null);
  const mapRef = useRef<HTMLElement>(null);

  // 스크롤 리빌
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      }),
      { threshold: 0.12 }
    );
    document.querySelectorAll(".rv").forEach((el) => io.observe(el));
    const rows = document.querySelectorAll("tbody tr");
    const rio = new IntersectionObserver(
      (es) => es.forEach((e) => {
        if (e.isIntersecting) {
          const i = Array.from(rows).indexOf(e.target as HTMLElement);
          setTimeout(() => e.target.classList.add("in"), i * 90);
          rio.unobserve(e.target);
        }
      }),
      { threshold: 0.1 }
    );
    rows.forEach((r) => rio.observe(r));
    const onScroll = () => {
      const h = document.documentElement;
      const p = document.getElementById("progress");
      if (p) p.style.width = (scrollY / (h.scrollHeight - innerHeight)) * 100 + "%";
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => { io.disconnect(); rio.disconnect(); removeEventListener("scroll", onScroll); };
  }, []);

  const openFromTable = (id: string) => {
    mapRef.current?.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => {
      setOpenId(id);
      requestAnimationFrame(() => {
        document.querySelector<HTMLButtonElement>(".m-panel.open .mp-close")?.focus({ preventScroll: true });
      });
    }, 650);
  };

  return (
    <>
      <div id="progress" />

      <header className="site-header">
        <div className="wrap" style={{ display: "flex", alignItems: "center" }}>
          <a className="logo" href="#">24</a>
          <div className="head-right">
            <a className="nl" href="#map">{t.nav1}</a>
            <a className="nl" href="#idx">{t.nav2}</a>
            <a className="nl" href="#contact">{t.nav3}</a>
            <div className="lang">
              <button className={lang === "ko" ? "on" : ""} onClick={() => setLang("ko")}>KR</button>
              <button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>EN</button>
            </div>
            <a className="head-cta" href="/request">{t.cta}</a>
          </div>
        </div>
      </header>

      <section className="wrap hero">
        <div className="hero-intro">
          <div className="hero-copy rv">
            <span className="eyebrow"><span className="eyebrow-line" /> {t.eyebrow}</span>
            <h1>{lang === "ko" ? (site.heroTitle.includes(",") ? <>{site.heroTitle.split(",")[0]},<br /><em>{site.heroTitle.split(",").slice(1).join(",").trim()}</em></> : site.heroTitle) : <>Every home,<br /><em>considered.</em></>}</h1>
          </div>
          <div className="hero-aside rv">
            <p>{t.intro}</p>
            <a className="text-link" href="#map">{t.viewMap} <span aria-hidden="true">↗</span></a>
          </div>
        </div>
        <div className="hero-stage">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/modern-house.jpg" alt="나무와 어우러진 현대적인 주택 외관" fetchPriority="high" />
          <div className="hero-image-overlay">
            <span className="hero-image-mark">24<span> / ESTATE</span></span>
            <span className="hero-image-note">{t.imageNote}</span>
          </div>
        </div>
        <div className="hero-bottom">
          <span className="hero-bottom-label">A MORE CONSIDERED WAY HOME <span>—</span> SEOUL</span>
          <div className="facts">
            <div><b>{site.dealCount}</b><span>{t.f1}</span></div>
            <div><b>{site.disputeCount}</b><span>{t.f2}</span></div>
            <div><b>{site.responseMin}</b><span>{t.f3}</span></div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE MAP (Leaflet) */}
      <section className="wrap map-sec" id="map" ref={mapRef}>
        <div className="slabel rv">
          <h2>{t.mT}</h2>
          <span className="hint">{t.mH}</span>
        </div>
        <div className="rv">
          <ListingMap listings={listings} lang={lang} openId={openId} onOpen={setOpenId} />
        </div>
      </section>

      {/* INDEX TABLE */}
      <section className="wrap idx" id="idx">
        <div className="idx-head rv">
          <h2>{t.idxT}</h2>
          <span className="mono">{String(listings.length).padStart(2, "0")} PROPERTIES</span>
        </div>
        {listings.length > 0 ? (
        <table>
          <thead>
            <tr>
              <th></th>
              <th>{t.th1}</th>
              <th>{t.th2}</th>
              <th>{t.th3}</th>
              <th>{t.th4}</th>
              <th>{t.th5}</th>
            </tr>
          </thead>
          <tbody>
            {listings.map((L) => (
              <tr key={L.id} onClick={() => openFromTable(L.id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openFromTable(L.id); } }} tabIndex={0} aria-label={`${L.name}, ${L.price} — ${t.mH}`}>
                <td className="thumb">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={L.img} alt="" />
                </td>
                <td className="no">{L.id}</td>
                <td className="name">{L.name}</td>
                <td className="area">{L.area}</td>
                <td className="price">{L.price}</td>
                <td>
                  <span className={"st " + STATUS_LABEL[L.status].cls}>
                    {STATUS_LABEL[L.status][lang]}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        ) : (
          <p className="mono idx-empty rv">{t.emptyI}</p>
        )}
      </section>

      {/* 4 CHECKS */}
      <section className="wrap proc" id="proc">
        <div className="slabel rv">
          <h2>{t.pT}</h2>
          <span className="mono">{t.pH}</span>
        </div>
        <div className="proc-grid rv">
          {t.checks.map((label, i) => (
            <div key={i} className="proc-item">
              <div className="pno">0{i + 1} / 04</div>
              {ICONS[i]}
              <h4>{label}</h4>
            </div>
          ))}
        </div>
      </section>

      {/* MATCHING BAND */}
      <section className="wrap band" id="match">
        <div className="band-in rv">
          <div>
            <div className="mono">MATCHING</div>
            <h2>{t.bT}</h2>
            <p className="sub">{t.bS}</p>
          </div>
          <a className="band-btn" href="/request">{t.bBtn}</a>
        </div>
      </section>

      {/* OFFICE */}
      <section className="wrap office" id="contact">
        <div className="o-grid">
          <div className="o-img">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/arch-min.jpg" alt="" />
          </div>
          <div className="o-right">
            <div className="mono rv">{t.cLabel}</div>
            <a className="mail rv" href={`mailto:${site.email}`}>{site.email}</a>
            <div className="o-meta rv">
              <div><span>{t.o1}</span><b>{site.phone}</b></div>
              <div><span>{t.o2}</span><b>{site.hours}</b></div>
              <div><span>{t.o3}</span><b>{site.address}</b></div>
              <div><span>{t.o4}</span><b>{site.license}</b></div>
              <div><span>{t.o5}</span><b>{site.insurance}</b></div>
            </div>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="wrap">
          <span className="mono">{t.foot}</span>
          <span className="mono">37.5665°N, 126.9780°E</span>
        </div>
      </footer>
    </>
  );
}
