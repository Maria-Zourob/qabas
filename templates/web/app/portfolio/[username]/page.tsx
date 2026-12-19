// ملف الإنجاز بشكل الكتاب: كل أسبوع «صفحة». زر التحميل يطبع الصفحة PDF من المتصفح.
// التصميم النهائي يُبنى على فكرة الكتاب في البورتفوليو — هذا هيكل فقط.
import { getPortfolio, signedImageUrl } from "@qabas/api";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PrintButton } from "./print-button";

export default async function PortfolioPage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const db = await createClient();
  const p = await getPortfolio(db, username);
  if (!p) notFound();
  const avatar = p.avatar_path ? await signedImageUrl(db, "avatars", p.avatar_path) : null;

  return (
    <main className="book mx-auto max-w-3xl p-6 print:p-0">
      <section className="book-page cover">
        {avatar && <img src={avatar} alt="" className="mx-auto h-32 w-32 rounded-full object-cover" />}
        <h1 className="font-heading text-4xl text-purple">{p.full_name ?? p.first_name}</h1>
        <p className="text-ink-muted">ملف الإنجاز · قبس</p>
      </section>
      {p.items.map((it) => (
        <section key={it.week_number} className="book-page">
          <p className="text-sm text-teal">الأسبوع {it.week_number} · {it.week_title}</p>
          <h2 className="font-heading text-2xl text-ink">{it.title}</h2>
          {it.description && <p className="mt-2">{it.description}</p>}
          {it.mentor_feedback && <blockquote className="mt-4 border-r-2 border-flame pr-3">{it.mentor_feedback}</blockquote>}
        </section>
      ))}
      <PrintButton />
    </main>
  );
}
