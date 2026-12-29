import { UserCircle } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { roleLabels } from "@/lib/permissions";
import EditUserButton from "@/components/team/edit-user-button";
import CreateUserForm from "@/components/team/create-user-form";

export const instant = false;

export default async function TeamPage() {
  const user = await requireUser();
  const members = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, updatedAt: true },
    orderBy: { name: "asc" },
  });

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Команда</h1>
          <p className="mt-1 text-sm text-slate-500">Учасники робочого простору TaskFlow</p>
        </div>
        <span className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white">Усього: {members.length}</span>
      </div>
      {user.role === "ADMIN" && <CreateUserForm />}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <h2 className="border-b border-slate-100 p-5 font-bold text-slate-900">Усі учасники</h2>
        <ul className="divide-y divide-slate-100">
          {members.map((member) => (
            <li key={member.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div className="flex min-w-0 flex-1 basis-52 items-center gap-3">
                <UserCircle size={34} className="shrink-0 text-slate-400" />
                <div className="min-w-0">
                  <p className="wrap-anywhere text-sm font-semibold text-slate-800">{member.name}{member.id === user.id ? " (ви)" : ""}</p>
                  <p className="break-all text-xs text-slate-500">{member.email}</p>
                </div>
              </div>
              <div className="ml-auto flex flex-wrap items-center gap-4">
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                  {roleLabels[member.role]}
                </span>
                {user.role === "ADMIN" && (
                  <EditUserButton
                    member={{ ...member, updatedAt: member.updatedAt.toISOString() }}
                    self={member.id === user.id}
                  />
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
