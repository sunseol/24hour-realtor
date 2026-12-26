"use client";

import { useState } from "react";

type Lang = "ko" | "en";

const T = {
  ko: {
    back: "← 메인으로",
    label: "매물 문의",
    h1: "원하는 조건을 알려주세요",
    promise: "희망 조건을 정리해 이메일로 문의할 수 있습니다.",
    g1: "거래 방식",
    g2: "지역",
    g3: "유형",
    g4: "예산",
    g5: "전용면적",
    g6: "희망 조건",
    g7: "연락 채널",
    trades: ["매매", "전세", "월세"],
    min: "최소",
    max: "최대",
    area: "기준",
    areas: ["강남", "서초", "송파", "성수", "연희", "마포"],
    areaEtc: "기타 지역 직접 입력",
    types: ["아파트", "오피스텔", "주택", "상가"],
    opt: "OPTIONAL",
    floor: "층수",
    floors: ["무관", "저층", "중층", "고층"],
    dir: "방위",
    dirs: ["무관", "남향", "남서향", "동향"],
    areaOpts: ["무관", "59㎡ 이하", "59–84㎡", "84–135㎡", "135㎡ 이상"],
    channels: ["카카오톡", "문자", "전화"],
    phone: "카카오톡 ID 또는 전화번호",
    go: "이메일로 문의하기",
    pv: "메일 앱에서 직접 보내야 문의가 전달됩니다. 이 페이지에는 정보가 저장되지 않습니다.",
    e1: "지역을 1개 이상 선택하세요",
    e2: "유형을 1개 이상 선택하세요",
    e3: "연락처를 입력하세요",
    doneLabel: "EMAIL DRAFT",
    doneT: "메일 전송을 완료해 주세요",
    doneS: "메일 앱에서 보내기를 눌러야 문의가 전달됩니다. 자동 접수되지 않습니다.",
    doneLink: "메일 앱 다시 열기 →",
    copyHint: "웹메일을 사용한다면 아래 내용을 복사해 보내주세요.",
    doneB: "← 메인으로",
    foot: "© 2026 24부동산",
  },
  en: {
    back: "← Main",
    label: "PROPERTY INQUIRY",
    h1: "Tell us what you are looking for",
    promise: "Summarize your preferences and send them by email.",
    g1: "Deal Type",
    g2: "District",
    g3: "Property Type",
    g4: "Budget",
    g5: "Net Area",
    g6: "Preferences",
    g7: "Contact Channel",
    trades: ["Sale", "Jeonse", "Monthly"],
    min: "Min",
    max: "Max",
    area: "Size",
    areas: ["강남", "서초", "송파", "성수", "연희", "마포"],
    areaEtc: "Other district",
    types: ["Apartment", "Officetel", "House", "Retail"],
    opt: "OPTIONAL",
    floor: "Floor",
    floors: ["Any", "Low", "Mid", "High"],
    dir: "Facing",
    dirs: ["Any", "South", "South-West", "East"],
    areaOpts: ["Any", "≤ 59㎡", "59–84㎡", "84–135㎡", "135㎡+"],
    channels: ["KakaoTalk", "Text", "Call"],
    phone: "KakaoTalk ID or phone number",
    go: "Compose email",
    pv: "Send the message in your mail app. This page does not store your details.",
    e1: "Pick at least one district",
    e2: "Pick at least one type",
    e3: "Enter your contact",
    doneLabel: "EMAIL DRAFT",
    doneT: "Finish sending your email",
    doneS: "Your request is not submitted until you send it from your mail app.",
    doneLink: "Open mail app again →",
    copyHint: "Using webmail? Copy the message below and send it manually.",
    doneB: "← Main",
    foot: "© 2026 24 Estate",
  },
} as const;

const BUDGET: Record<string, string[]> = {
  "매매": ["무관", "~5억", "5–10억", "10–20억", "20–40억", "40억+"],
  "전세": ["무관", "~3억", "3–5억", "5–10억", "10–20억", "20억+"],
  "월세": ["무관", "~1천만", "1–3천만", "3–5천만", "5천만–1억", "1억+"],
};

export default function RequestForm({ email, officePhone }: { email: string; officePhone: string }) {
  const [lang, setLang] = useState<Lang>("ko");
  const t = T[lang];

  const [tradeIdx, setTradeIdx] = useState(0);
  const [bMin, setBMin] = useState(0);
  const [bMax, setBMax] = useState(BUDGET["매매"].length - 1);
  const [areas, setAreas] = useState<number[]>([]);
  const [areaEtc, setAreaEtc] = useState("");
  const [types, setTypes] = useState<number[]>([]);
  const [areaSel, setAreaSel] = useState(0);
  const [floorSel, setFloorSel] = useState(0);
  const [dirSel, setDirSel] = useState(0);
  const [channel, setChannel] = useState(0);
  const [phone, setPhone] = useState("");
  const [errs, setErrs] = useState<{ area: boolean; type: boolean; phone: boolean }>({
    area: false,
    type: false,
    phone: false,
  });
  const [echo, setEcho] = useState<string | null>(null);
  const [draftHref, setDraftHref] = useState("");
  const [draftBody, setDraftBody] = useState("");

  const budget = BUDGET[T.ko.trades[tradeIdx]];

  const toggle = (arr: number[], i: number) =>
    arr.includes(i) ? arr.filter((x) => x !== i) : [...arr, i];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const areaOk = areas.length > 0 || areaEtc.trim().length > 0;
    const typeOk = types.length > 0;
    const phoneOk = phone.trim().length > 0;
    setErrs({ area: !areaOk, type: !typeOk, phone: !phoneOk });
    if (!areaOk || !typeOk || !phoneOk) return;
    const regionAll = [
      ...areas.map((i) => t.areas[i]),
      ...(areaEtc.trim() ? [areaEtc.trim()] : []),
    ].join(", ");
    const sel = [
      regionAll,
      types.map((i) => t.types[i]).join("/"),
      `${t.trades[tradeIdx]} ${budget[bMin]}~${budget[bMax]}`,
    ].join(" · ");
    const body = [
      `희망 조건 / Preferences: ${sel}`,
      `전용면적 / Area: ${t.areaOpts[areaSel]}`,
      `층 / Floor: ${t.floors[floorSel]}`,
      `방위 / Facing: ${t.dirs[dirSel]}`,
      `연락 채널 / Contact channel: ${t.channels[channel]}`,
      `연락처 / Contact: ${phone.trim()}`,
    ].join("\n");
    const href = `mailto:${email}?subject=${encodeURIComponent("24부동산 매물 문의")}&body=${encodeURIComponent(body)}`;
    setEcho(sel);
    setDraftHref(href);
    setDraftBody(body);
    window.location.href = href;
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const changeTrade = (i: number) => {
    setTradeIdx(i);
    setBMin(0);
    setBMax(BUDGET[T.ko.trades[i]].length - 1);
  };

  return (
    <>
      <header className="site-header">
        <div className="wrap" style={{ display: "flex", alignItems: "center" }}>
          <a className="logo" href="/">24</a>
          <div className="head-right">
            <a className="nl request-back" href="/">{t.back}</a>
            <div className="lang">
              <button className={lang === "ko" ? "on" : ""} onClick={() => setLang("ko")}>KR</button>
              <button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>EN</button>
            </div>
          </div>
        </div>
      </header>

      <main className="form-wrap">
        {!echo ? (
          <>
            <div className="form-head">
              <span className="mono">{t.label}</span>
              <h1>{t.h1}</h1>
              <p className="promise">{t.promise}</p>
            </div>

            <form onSubmit={submit} noValidate>
              <div className="grp">
                <div className="grp-head">
                  <span className="gno">01</span>
                  <h3>{t.g1}</h3>
                </div>
                <div className="seg">
                  {t.trades.map((label, i) => (
                    <button
                      key={label}
                      type="button"
                      className={tradeIdx === i ? "on" : ""}
                      onClick={() => changeTrade(i)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className={"grp" + (errs.area ? " err" : "")}>
                <div className="grp-head">
                  <span className="gno">02</span>
                  <h3>{t.g2}</h3>
                </div>
                <div className="chips">
                  {t.areas.map((a, i) => (
                    <button
                      key={a}
                      type="button"
                      className={"chip" + (areas.includes(i) ? " on" : "")}
                      onClick={() => setAreas(toggle(areas, i))}
                    >
                      {a}
                    </button>
                  ))}
                </div>
                <input
                  className="tinput etc"
                  value={areaEtc}
                  onChange={(e) => setAreaEtc(e.target.value)}
                  placeholder={t.areaEtc}
                />
                <p className="emsg">{t.e1}</p>
              </div>

              <div className={"grp" + (errs.type ? " err" : "")}>
                <div className="grp-head">
                  <span className="gno">03</span>
                  <h3>{t.g3}</h3>
                </div>
                <div className="chips">
                  {t.types.map((label, i) => (
                    <button
                      key={label}
                      type="button"
                      className={"chip" + (types.includes(i) ? " on" : "")}
                      onClick={() => setTypes(toggle(types, i))}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <p className="emsg">{t.e2}</p>
              </div>

              <div className="grp">
                <div className="grp-head">
                  <span className="gno">04</span>
                  <h3>{t.g4}</h3>
                </div>
                <div className="selrow">
                  <div className="selwrap">
                    <span>{t.min}</span>
                    <select value={bMin} onChange={(e) => {
                      const next = Number(e.target.value);
                      setBMin(next);
                      if (next !== 0 && bMax !== 0 && next > bMax) setBMax(next);
                    }}>
                      {budget.map((o, i) => <option key={o} value={i}>{o}</option>)}
                    </select>
                  </div>
                  <div className="selwrap">
                    <span>{t.max}</span>
                    <select value={bMax} onChange={(e) => {
                      const next = Number(e.target.value);
                      setBMax(next);
                      if (next !== 0 && bMin !== 0 && next < bMin) setBMin(next);
                    }}>
                      {budget.map((o, i) => <option key={o} value={i}>{o}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              <div className="grp">
                <div className="grp-head">
                  <span className="gno">05</span>
                  <h3>{t.g5}</h3>
                </div>
                <div className="selrow">
                  <div className="selwrap">
                    <span>{t.area}</span>
                    <select value={areaSel} onChange={(e) => setAreaSel(+e.target.value)}>
                      {t.areaOpts.map((o, i) => <option key={o} value={i}>{o}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              <div className="grp">
                <div className="grp-head">
                  <span className="gno">06</span>
                  <h3>{t.g6}</h3>
                  <span className="opt">{t.opt}</span>
                </div>
                <div className="selrow">
                  <div className="selwrap">
                    <span>{t.floor}</span>
                    <select value={floorSel} onChange={(e) => setFloorSel(+e.target.value)}>
                      {t.floors.map((o, i) => <option key={o} value={i}>{o}</option>)}
                    </select>
                  </div>
                  <div className="selwrap">
                    <span>{t.dir}</span>
                    <select value={dirSel} onChange={(e) => setDirSel(+e.target.value)}>
                      {t.dirs.map((o, i) => <option key={o} value={i}>{o}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              <div className={"grp" + (errs.phone ? " err" : "")}>
                <div className="grp-head">
                  <span className="gno">07</span>
                  <h3>{t.g7}</h3>
                </div>
                <div className="chips">
                  {t.channels.map((label, i) => (
                    <button
                      key={label}
                      type="button"
                      className={"chip" + (channel === i ? " on" : "")}
                      onClick={() => setChannel(i)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <input
                  className="tinput etc"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={t.phone}
                />
                <p className="emsg">{t.e3}</p>
              </div>

              <div className="submit">
                <button className="go" type="submit">{t.go}</button>
                <p className="privacy mono">{t.pv}</p>
              </div>
            </form>
          </>
        ) : (
          <section className="done-box">

            <div className="mono">{t.doneLabel}</div>
            <h2>{t.doneT}</h2>
            <div className="echo">{echo}</div>
            <p className="promise">{t.doneS}</p>
            <p className="draft-hint">{t.copyHint} <a href={`mailto:${email}`}>{email}</a></p>
            <textarea className="draft-body" aria-label={t.copyHint} readOnly value={draftBody} onFocus={(e) => e.target.select()} />
            <a className="back" href={draftHref}>{t.doneLink}</a>
            <a className="back" href="/">{t.doneB}</a>
          </section>
        )}
      </main>

      <footer className="site-footer">
        <div className="wrap">
          <span className="mono">{t.foot}</span>
          <span className="mono">{officePhone}</span>
        </div>
      </footer>
    </>
  );
}
