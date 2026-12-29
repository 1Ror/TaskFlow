"use client";

import { useActionState } from "react";
import { changePassword, type LoginState } from "@/app/actions/auth-actions";

const initialState: LoginState = { message: "" };
const inputClass = "w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export default function ChangePasswordForm() {
  const [state, action, pending] = useActionState(changePassword, initialState);

  return (
    <form action={action} className="max-w-xl space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div>
        <h2 className="text-lg font-bold text-slate-900">Змінити пароль</h2>
        <p className="mt-1 text-sm text-slate-500">Після зміни пароля потрібно буде увійти знову на всіх пристроях.</p>
      </div>
      <div>
        <label htmlFor="current-password" className="mb-2 block text-sm font-medium text-slate-700">Поточний пароль</label>
        <input id="current-password" name="currentPassword" type="password" autoComplete="current-password" required maxLength={72} className={inputClass} />
      </div>
      <div>
        <label htmlFor="new-password" className="mb-2 block text-sm font-medium text-slate-700">Новий пароль</label>
        <input id="new-password" name="newPassword" type="password" autoComplete="new-password" required minLength={12} maxLength={72} placeholder="Щонайменше 12 символів" className={inputClass} />
      </div>
      <div>
        <label htmlFor="confirm-password" className="mb-2 block text-sm font-medium text-slate-700">Повторіть новий пароль</label>
        <input id="confirm-password" name="confirmPassword" type="password" autoComplete="new-password" required minLength={12} maxLength={72} className={inputClass} />
      </div>
      {state.message && <p role="alert" className="text-sm text-red-600">{state.message}</p>}
      <button type="submit" disabled={pending} className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
        {pending ? "Збереження..." : "Змінити пароль"}
      </button>
    </form>
  );
}
