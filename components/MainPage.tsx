"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { STATUS_LABEL } from "@/lib/listings";
import type { CMSListing, SiteContent } from "@/lib/content";

const ListingMap = dynamic(() => import("@/components/ListingMap"), { ssr: false });

type Lang = "ko" | "en";

const T = {
  ko: {
    nav1: "지도", nav2: "매물", nav3: "문의", cta: "매물 문의",
    eyebrow: "서울 · 매물 탐색",
    intro: "위치를 살펴보고, 조건을 비교하고, 궁금한 점은 직접 문의하세요.",
    viewMap: "지도로 살펴보기", listingCount: "공개 매물", demoCount: "데모 매물",
    demoNotice: "현재 등록된 매물은 테스트 데이터입니다. 실제 거래 가능한 매물이 아닙니다.",
    demoBadge: "데모 · 실제 매물 아님", noListings: "아직 공개된 매물이 없습니다.",
    allListings: "매물 목록 보기", mT: "지도에서 찾기",
    mH: "매물 카드를 선택하면 지도에서 위치를 확인할 수 있습니다.",
    emptyI: "공개 매물 준비 중 — 조건을 적어 문의할 수 있습니다.",
    idxT: "매물 목록", th1: "No", th2: "위치", th3: "전용", th4: "금액", th5: "상태",
    pT: "매물 확인 항목", pH: "문의 전 확인할 자료",
    checks: ["등기부 등본", "감정가 대조", "관리비 3개년", "개발 계획 확인"],
    bT: "매물 문의", bS: "희망 조건을 정리하고 이메일로 문의하세요.",
    bBtn: "문의 작성하기 →", cLabel: "문의",
    o1: "전화", o2: "운영", o3: "사무소", o4: "등록", o5: "공제",
    foot: "© 2026 24부동산 · Map: © OpenStreetMap contributors",
  },
  en: {
    nav1: "Map", nav2: "Listings", nav3: "Contact", cta: "Inquire",
    eyebrow: "Seoul · Property search",
    intro: "Explore locations, compare the details, and get in touch when you have a question.",
    viewMap: "Explore the map", listingCount: "Published listings", demoCount: "Demo listings",
    demoNotice: "The current listing is sample data, not a property available for sale.",
    demoBadge: "Demo · Not a real listing", noListings: "There are no published listings yet.",
    allListings: "View all listings", mT: "Explore the map",
    mH: "Select a listing to locate it on the map.",
    emptyI: "No published listings yet — share your preferences by email.",
    idxT: "Property listings", th1: "No", th2: "District", th3: "Area", th4: "Price", th5: "Status",
    pT: "What to check", pH: "CHECK BEFORE INQUIRING",
    checks: ["Registry Copy", "Appraisal Match", "Dues · 3 Years", "Development Plans"],
    bT: "Property inquiry", bS: "Share your preferred area and budget by email.",
    bBtn: "Compose an inquiry →", cLabel: "Contact",
    o1: "Phone", o2: "Hours", o3: "Office", o4: "License", o5: "Insured",
    foot: "© 2026 24 Estate · Map: © OpenStreetMap contributors",
  },
} as const;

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
  const isDemo = (listing: CMSListing) => /^test[-_]/i.test(listing.id);
  const publishedCount = listings.filter((listing) => !isDemo(listing)).length;
  const demoCount = listings.length - publishedCount;

  const focusMapPanel = () => {
    requestAnimationFrame(() => {
      document.querySelector<HTMLButtonElement>(".m-panel.open .mp-close")?.focus({ preventScroll: true });
    });
  };

  const openFromTable = (id: string) => {
    mapRef.current?.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => {
      setOpenId(id);
      focusMapPanel();
    }, 650);
  };

  return (
    <>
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
          <div className="hero-copy">
            <span className="eyebrow">{t.eyebrow}</span>
            <h1>{lang === "ko" ? site.heroTitle : <>Find your place in Seoul.<br />Start with the map.</>}</h1>
          </div>
          <div className="hero-aside">
            <p>{t.intro}</p>
            <a className="text-link" href="#map">{t.viewMap} <span aria-hidden="true">↗</span></a>
          </div>
        </div>
        <div className="hero-status" aria-live="polite">
          <span><b>{publishedCount}</b> {t.listingCount}</span>
          {demoCount > 0 && <span><b>{demoCount}</b> {t.demoCount}</span>}
          {demoCount > 0 && <p>{t.demoNotice}</p>}
        </div>
      </section>

      <section className="wrap map-sec" id="map" ref={mapRef}>
        <div className="slabel">
          <h2>{t.mT}</h2>
          <span className="hint">{t.mH}</span>
        </div>
        <div className="browse-shell">
          <div className="browse-list">
            <div className="browse-list-head">
              <span>{lang === "ko" ? "등록된 매물" : "Listings"}</span>
              <span>{String(listings.length).padStart(2, "0")}</span>
            </div>
            {listings.length ? listings.slice(0, 4).map((listing) => (
              <button
                key={listing.id}
                type="button"
                className={"browse-card" + (openId === listing.id ? " selected" : "")}
                onClick={() => { setOpenId(listing.id); focusMapPanel(); }}
              >
                <span className="browse-card-image">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={listing.img} alt="" />
                </span>
                <span className="browse-card-content">
                  <span className="browse-card-label">{isDemo(listing) ? t.demoBadge : listing.district}</span>
                  <strong>{listing.name}</strong>
                  <span className="browse-card-meta">{listing.area} <span aria-hidden="true">·</span> {listing.price}</span>
                </span>
                <span className="browse-card-arrow" aria-hidden="true">↗</span>
              </button>
            )) : <div className="browse-empty"><p>{t.noListings}</p><a href="/request">{t.cta} →</a></div>}
            {listings.length > 4 && <a className="browse-all" href="#idx">{t.allListings} ↗</a>}
            <div className="browse-note">{demoCount > 0 ? t.demoNotice : t.mH}</div>
          </div>
          <ListingMap listings={listings} lang={lang} openId={openId} onOpen={setOpenId} />
        </div>
      </section>

      {/* INDEX TABLE */}
      <section className="wrap idx" id="idx">
        <div className="idx-head">
          <h2>{t.idxT}</h2>
          <span className="mono">{String(listings.length).padStart(2, "0")} {lang === "ko" ? "건" : "LISTINGS"}</span>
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
                    {isDemo(L) ? t.demoBadge : STATUS_LABEL[L.status][lang]}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        ) : (
          <p className="mono idx-empty">{t.emptyI}</p>
        )}
      </section>

      {/* DOCUMENT CHECKLIST */}
      <section className="wrap proc" id="proc">
        <div className="slabel">
          <h2>{t.pT}</h2>
          <span className="mono">{t.pH}</span>
        </div>
        <div className="proc-grid">
          {t.checks.map((label, i) => (
            <div key={i} className="proc-item">
              <span className="pno">0{i + 1}</span>
              <h4>{label}</h4>
            </div>
          ))}
        </div>
      </section>

      {/* MATCHING BAND */}
      <section className="wrap band" id="match">
        <div className="band-in">
          <div>
            <div className="mono">{lang === "ko" ? "새 매물 알림" : "LISTING ALERTS"}</div>
            <h2>{t.bT}</h2>
            <p className="sub">{t.bS}</p>
          </div>
          <a className="band-btn" href="/request">{t.bBtn}</a>
        </div>
      </section>

      {/* OFFICE */}
      <section className="wrap office" id="contact">
        <div className="o-grid">
          <div className="o-intro">
            <span>24 / {lang === "ko" ? "부동산" : "ESTATE"}</span>
            <h2>{lang === "ko" ? <>집을 찾는 과정에<br />도움이 필요하신가요?</> : <>Questions about<br />your next home?</>}</h2>
            <p>{lang === "ko" ? "매물과 지역에 관한 질문을 남겨주세요." : "Get in touch about a listing or an area."}</p>
          </div>
          <div className="o-right">
            <div className="mono">{t.cLabel}</div>
            <a className="mail" href={`mailto:${site.email}`}>{site.email}</a>
            <div className="o-meta">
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

        </div>
      </footer>
    </>
  );
}
