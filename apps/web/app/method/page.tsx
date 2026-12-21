import "./page.css";
import type { Metadata } from "next";
import { MethodView } from "@/components/pages/method-view";

export const metadata: Metadata = {
  title: "منهجيتنا",
  description: "منهجيتنا: تعلّم في البيت ولقاء وجاهي كل أسبوع، وخمس مراحل من الاختيار إلى القيادة، مصمّمة لظروف غزة.",
  openGraph: {
    title: "منهجيتنا | قبس",
    description: "منهجيتنا: تعلّم في البيت ولقاء وجاهي كل أسبوع، وخمس مراحل من الاختيار إلى القيادة، مصمّمة لظروف غزة.",
  },
};

export default function MethodPage() {
  return <MethodView />;
}
