import { requireAdminPage } from "@/lib/auth/session";
import { Sidebar } from "@/components/admin/Sidebar";
export const dynamic = "force-dynamic";
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdminPage();
  return (
    <>
      <Sidebar email={admin.email} />
      <div className="lg:pl-64"><div className="mx-auto max-w-7xl p-4 sm:p-8">{children}</div></div>
    </>
  );
}
