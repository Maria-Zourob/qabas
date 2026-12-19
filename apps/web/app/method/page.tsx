import "./page.css";
import type { Metadata } from "next";
import { MethodView } from "@/components/pages/method-view";

export const metadata: Metadata = { title: "منهجيتنا" };

export default function MethodPage() {
  return <MethodView />;
}
