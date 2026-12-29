import type { Metadata } from "next";
import { OfficeShell, PhoneLink } from "@/components/OfficeShell";
import { getSite, isVerifiedOffice } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  return { title: isVerifiedOffice(site) ? `${site.officeName} | 사무소 소개` : "사무소 정보 확인 중" };
}
export const dynamic = "force-dynamic";

export default async function Page() {
  const site = await getSite();
  const verified = isVerifiedOffice(site);
  return <OfficeShell site={site}><main id="main-content" className="office-container office-page office-about"><div className="office-page-heading"><span className="office-kicker">사무소 소개</span><h1>{verified ? site.officeName : "사무소 소개"}</h1><p>{verified ? `${site.agentName} 공인중개사` : "등록정보 확인 후 중개사를 소개합니다."}</p></div>
    <div className="office-agent"><div className="office-agent-photo">{verified && site.agentPhoto ? <img src={site.agentPhoto} alt={`${site.agentName} 공인중개사 실제 사진`} /> : <div className="office-photo-placeholder">중개사 실물 프로필 사진 준비 중</div>}</div><div className="office-agent-details"><span className="office-kicker">담당 공인중개사</span><h2>{verified ? site.agentName : "중개사 정보 확인 중"}</h2><dl><div><dt>사무소 명칭</dt><dd>{verified ? site.officeName : "확인 중"}</dd></div><div><dt>중개사무소 등록번호</dt><dd>{verified ? site.license : "확인 중"}</dd></div><div><dt>공제 가입</dt><dd>{verified ? site.insurance : "확인 중"}</dd></div><div><dt>사무실 주소</dt><dd>{verified ? site.address : "확인 중"}</dd></div></dl><PhoneLink site={site} className="office-primary-button" /></div></div>
  </main></OfficeShell>;
}
