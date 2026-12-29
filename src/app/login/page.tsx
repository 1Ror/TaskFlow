import { Suspense } from "react";
import { redirect } from "next/navigation";
import { BriefcaseBusiness } from "lucide-react";
import type { Metadata } from "next";
import LoginForm from "@/components/auth/login-form";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Вхід | TaskFlow" };
export const instant = false;

async function LoginContent() {
  if (await getCurrentUser()) redirect("/dashboard");

  return (
    <>
      <h1 className="text-2xl font-bold text-slate-900">Вхід до TaskFlow</h1>
      <p className="mb-7 mt-2 text-sm text-slate-500">
        Увійдіть до свого облікового запису, щоб працювати з проєктами та завданнями.
      </p>
      <LoginForm />
      <p className="mt-6 border-t border-slate-100 pt-5 text-center text-xs text-slate-500">
        Немає облікового запису? Зверніться до адміністратора.
      </p>
    </>
  );
}

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-7 flex items-center justify-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
            <BriefcaseBusiness size={24} />
          </div>
          <span className="text-2xl font-bold text-slate-900">TaskFlow</span>
        </div>
        <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
          <Suspense fallback={<p className="text-sm text-slate-500">Завантаження...</p>}>
            <LoginContent />
          </Suspense>
        </section>
      </div>
    </main>
  );
}
