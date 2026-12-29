import Link from "next/link";
import { LogOut, UserCircle } from "lucide-react";
import type { Role } from "@/generated/prisma/enums";
import { roleLabels } from "@/lib/permissions";
import { logout } from "@/app/actions/auth-actions";

export default function Header({
  user,
}: {
  user: { name: string; role: Role };
}) {
  return (
    <header className="flex min-h-20 flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-8 py-3">
      <h2 className="text-lg font-semibold text-slate-800">
        Керуй своїми проєктами та завданнями
      </h2>
      <div className="flex items-center gap-5">
        <Link href="/profile" className="flex items-center gap-2 text-slate-500 hover:text-blue-600">
          <UserCircle size={34} />
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-slate-800">{user.name}</p>
            <p className="text-xs text-slate-500">{roleLabels[user.role]}</p>
          </div>
        </Link>
        <form action={logout} className="border-l border-slate-200 pl-5">
          <button
            type="submit"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={18} />
            Вийти
          </button>
        </form>
      </div>
    </header>
  );
}
