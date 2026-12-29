"use client";

import { useActionState } from "react";
import { createUser, type CreateUserState } from "@/app/actions/user-actions";
import { roleLabels } from "@/lib/permissions";

const initialState: CreateUserState = { success: false, message: "" };
const inputClass = "w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export default function CreateUserForm() {
  const [state, action, pending] = useActionState(createUser, initialState);

  return (
    <form action={action} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="mb-5 text-lg font-bold text-slate-900">Додати учасника</h2>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="new-user-name" className="mb-2 block text-sm font-medium text-slate-700">Ім’я</label>
          <input id="new-user-name" name="name" placeholder="Ім’я користувача" required minLength={2} maxLength={100} className={inputClass} />
        </div>
        <div>
          <label htmlFor="new-user-email" className="mb-2 block text-sm font-medium text-slate-700">Електронна пошта</label>
          <input id="new-user-email" name="email" type="email" placeholder="name@example.com" required maxLength={254} autoComplete="off" className={inputClass} />
        </div>
        <div>
          <label htmlFor="new-user-password" className="mb-2 block text-sm font-medium text-slate-700">Початковий пароль</label>
          <input id="new-user-password" name="password" type="password" required minLength={12} maxLength={72} autoComplete="new-password" placeholder="Щонайменше 12 символів" className={inputClass} />
        </div>
        <div>
          <label htmlFor="new-user-role" className="mb-2 block text-sm font-medium text-slate-700">Роль</label>
          <select id="new-user-role" name="role" defaultValue="EXECUTOR" required className={inputClass}>
            {Object.entries(roleLabels).map(([role, label]) => <option key={role} value={role}>{label}</option>)}
          </select>
        </div>
      </div>
      <p className="mt-4 text-xs text-slate-500">Передайте початковий пароль користувачу безпечним способом. Він зможе змінити його у профілі.</p>
      {state.message && (
        <p role="status" className={"mt-4 text-sm " + (state.success ? "text-green-600" : "text-red-600")}>{state.message}</p>
      )}
      <button type="submit" disabled={pending} className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
        {pending ? "Створення..." : "Додати користувача"}
      </button>
    </form>
  );
}
