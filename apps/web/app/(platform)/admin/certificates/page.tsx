import { CERTIFICATE_MIN_WEEKS } from "@qabas/shared";
import type { Metadata } from "next";
import { PageHead, PlatformShell } from "@/components/platform/shell";
import { getCurrentUser, getDashboardStats, listCertificateRows, listWeeks } from "@/lib/platform/data";
import { CertificatesTable } from "./table";

export const metadata: Metadata = { title: "الشهادات" };

export default async function CertificatesPage() {
  const me = await getCurrentUser("admin");
  const [rows, weeks, stats] = await Promise.all([listCertificateRows(), listWeeks(), getDashboardStats()]);
  return (
    <PlatformShell
      role="admin"
      active="certificates"
      user={{ name: me?.full_name ?? "", avatar: me?.avatar_url }}
      counts={{ applications: stats.newApplications, messages: stats.unreadMessages }}
    >
      <PageHead
        title="شهادات الإتمام"
        text={`يستحق الطالب الشهادة بعد ${CERTIFICATE_MIN_WEEKS} أسابيع مراجَعة على الأقل. كل شهادة فيها رمز QR يتحقق منه أي أحد.`}
      />
      <CertificatesTable initial={rows} totalWeeks={weeks.length} min={CERTIFICATE_MIN_WEEKS} />
    </PlatformShell>
  );
}
