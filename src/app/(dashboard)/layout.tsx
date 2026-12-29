import { Suspense } from "react";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { requireUser } from "@/lib/auth";

export const instant = false;

async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />
      <div className="ml-64 min-h-screen">
        <Header user={user} />
        <main className="p-8">{children}</main>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Завантаження...</div>}>
      <ProtectedLayout>{children}</ProtectedLayout>
    </Suspense>
  );
}
