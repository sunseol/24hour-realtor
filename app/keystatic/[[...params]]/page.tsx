"use client";
import { makePage } from "@keystatic/next/ui/app";
import keystaticConfig from "../../../keystatic.config";
import "./admin.css";

export const dynamic = "force-dynamic";
const KeystaticPage = makePage(keystaticConfig);

export default function Page() {
  return <div className="office-admin"><KeystaticPage /></div>;
}
