import type { Metadata } from "next";
import RequestForm from "@/components/RequestForm";
import { notFound } from "next/navigation";
import { getSite, isVerifiedOffice } from "@/lib/content";

export const metadata: Metadata = {
  title: "매물 알림 등록 — 24부동산",
  description:
    "원하는 조건을 정리하고 이메일로 문의하세요.",
};

export default async function Page() {
  const site = await getSite();
  if (!isVerifiedOffice(site) || !site.email.trim()) notFound();
  return <RequestForm email={site.email} officePhone={site.phone} />;
}
