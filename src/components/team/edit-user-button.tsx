"use client";

import { useId, useRef, useState, useTransition, type FormEvent } from "react";
import { Check, Pencil, X } from "lucide-react";
import Link from "next/link";
import { updateUser } from "@/app/actions/user-actions";
import { roleLabels } from "@/lib/permissions";

type Member = {
  id: string;
  name: string;
  email: string;
  role: keyof typeof roleLabels;
  updatedAt: string;
};

const field = "mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50 disabled:text-slate-600";
const label = "block text-sm font-medium text-slate-700";

export default function EditUserButton({ member, self }: { member: Member; self: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [draft, setDraft] = useState<Member | null>(null);
  const [reset, setReset] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, startTransition] = useTransition();

  function openEditor() {
    setDraft(member);
    setError("");
    setNotice("");
    setReset(false);
    dialog.current?.showModal();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    setError("");
    startTransition(async () => {
      const result = await updateUser(data);
      if (!result.success) {
        setError(result.message);
        return;
      }
      setNotice(result.message);
      dialog.current?.close();
    });
  }

  const emailChanged = draft && draft.email.trim().toLowerCase() !== member.email;
  return (
    <>
      <button type="button" onClick={openEditor} aria-haspopup="dialog"
        aria-label={`Редагувати профіль — ${member.name}`}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-blue-700 transition hover:border-blue-200 hover:bg-blue-50">
        <Pencil size={15} aria-hidden="true" /> Редагувати
      </button>
      {notice && (
        <span role="status" className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
          <Check size={15} /> {notice}
        </span>
      )}
      <dialog ref={dialog} aria-labelledby={titleId}
        onCancel={(event) => { if (pending) event.preventDefault(); }}
        onClose={() => setDraft(null)}
        className="m-auto max-h-[92dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl bg-white text-slate-900 shadow-xl backdrop:bg-slate-900/40">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-6 py-5">
          <div className="min-w-0">
            <h2 id={titleId} className="text-lg font-bold">Редагування профілю</h2>
            <p className="mt-1 break-all text-sm text-slate-500">{member.email}</p>
          </div>
          <button type="button" aria-label="Закрити" disabled={pending}
            onClick={() => dialog.current?.close()}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
            <X size={18} />
          </button>
        </div>
        {draft && (
          <form onSubmit={submit} autoComplete="off">
            <input type="hidden" name="id" value={draft.id} />
            <input type="hidden" name="updatedAt" value={draft.updatedAt} />
            <fieldset disabled={pending} className="space-y-4 px-6 py-5">
              <label className={label}>
                Ім’я
                <input className={field} name="name" required minLength={2} maxLength={100}
                  value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
              </label>
              <label className={label}>
                Електронна пошта
                <input className={field} type="email" name="email" required maxLength={254}
                  value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
              </label>
              <label className={label}>
                Роль
                <select className={field} disabled={self} name="role" value={draft.role}
                  onChange={(e) => setDraft({ ...draft, role: e.target.value as Member["role"] })}>
                  {Object.entries(roleLabels).map(([value, text]) => (
                    <option key={value} value={value}>{text}</option>
                  ))}
                </select>
              </label>
              {self ? (
                <>
                  <input type="hidden" name="role" value="ADMIN" />
                  <p className="text-sm text-slate-600">
                    Власну роль змінити не можна. Змінити свій пароль можна в розділі{" "}
                    <Link href="/profile" className="text-blue-700 underline">«Профіль»</Link>.
                  </p>
                </>
              ) : (
                <div className="space-y-3 border-t border-slate-100 pt-4">
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                    <input type="checkbox" name="resetPassword" checked={reset}
                      onChange={(e) => setReset(e.target.checked)} className="size-4 accent-blue-600" />
                    Встановити новий пароль
                  </label>
                  {reset && (
                    <>
                      <label className={label}>
                        Новий пароль
                        <input className={field} type="password" name="password" autoComplete="new-password"
                          placeholder="Щонайменше 12 символів" required minLength={12} maxLength={72} />
                      </label>
                      <label className={label}>
                        Повторіть новий пароль
                        <input className={field} type="password" name="confirmPassword" autoComplete="new-password"
                          required minLength={12} maxLength={72} />
                      </label>
                    </>
                  )}
                </div>
              )}
              {(emailChanged || draft.role !== member.role || reset) && (
                <p className="rounded-lg bg-blue-50 px-3 py-2.5 text-sm text-blue-900">
                  {self ? "Після збереження увійдіть знову з новою адресою."
                    : "Після збереження користувачу потрібно буде знову увійти на всіх пристроях."}
                </p>
              )}
              {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            </fieldset>
            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 px-6 py-4">
              <button type="button" disabled={pending} onClick={() => dialog.current?.close()}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                Скасувати
              </button>
              <button type="submit" disabled={pending}
                className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
                {pending ? "Збереження…" : "Зберегти зміни"}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}
