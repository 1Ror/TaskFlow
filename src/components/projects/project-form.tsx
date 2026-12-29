"use client";

import { useActionState, useEffect, useRef } from "react";
import {
  createProject,
  type CreateProjectState,
} from "@/app/actions/project-actions";

type User = {
  id: string;
  name: string;
  email: string;
};

const initialState: CreateProjectState = {
  success: false,
  message: "",
};

export default function ProjectForm({ users }: { users: User[] }) {
  const [state, formAction, pending] = useActionState(
    createProject,
    initialState
  );

  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <h2 className="mb-5 text-lg font-bold text-slate-900">
        Створити новий проєкт
      </h2>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label
            htmlFor="name"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Назва проєкту
          </label>

          <input
            id="name"
            name="name"
            type="text"
            required
            minLength={2}
            placeholder="Наприклад, Розробка вебсайту"
            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label
            htmlFor="ownerId"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Власник проєкту
          </label>

          <select
            id="ownerId"
            name="ownerId"
            required
            defaultValue=""
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="" disabled>
              Оберіть користувача
            </option>

            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} ({user.email})
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label
            htmlFor="description"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Опис проєкту
          </label>

          <textarea
            id="description"
            name="description"
            rows={3}
            placeholder="Короткий опис проєкту..."
            className="w-full resize-y rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      {state.message && (
        <p
          className={`mt-4 text-sm ${
            state.success ? "text-green-600" : "text-red-600"
          }`}
        >
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending || users.length === 0}
        className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending ? "Створення..." : "Створити проєкт"}
      </button>

      {users.length === 0 && (
        <p className="mt-3 text-sm text-red-500">
          Спочатку потрібно створити користувачів.
        </p>
      )}
    </form>
  );
}
