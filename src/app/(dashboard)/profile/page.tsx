import ChangePasswordForm from "@/components/auth/change-password-form";
import { UserCircle } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { roleLabels } from "@/lib/permissions";

export const instant = false;

export default async function ProfilePage() {
  const user = await requireUser();
  return (
    <section className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Профіль</h1>
        <p className="mt-1 text-sm text-slate-500">Дані вашого облікового запису</p>
      </div>
      <div className="max-w-xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-4">
          <UserCircle size={54} className="text-blue-600" />
          <div>
            <h2 className="text-lg font-bold text-slate-900">{user.name}</h2>
            <span className="mt-1 inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              {roleLabels[user.role]}
            </span>
          </div>
        </div>
        <dl className="space-y-4 border-t border-slate-100 pt-5">
          <div>
            <dt className="text-xs font-medium text-slate-500">Ім’я</dt>
            <dd className="mt-1 text-sm font-medium text-slate-900">{user.name}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Електронна пошта</dt>
            <dd className="mt-1 break-all text-sm font-medium text-slate-900">{user.email}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Роль</dt>
            <dd className="mt-1 text-sm font-medium text-slate-900">{roleLabels[user.role]}</dd>
          </div>
        </dl>
      </div>
      <ChangePasswordForm />
    </section>
  );
}
