"use client";

import { deleteProject } from "@/app/actions/project-actions";

type DeleteProjectButtonProps = {
  projectId: string;
};

export default function DeleteProjectButton({
  projectId,
}: DeleteProjectButtonProps) {
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    const confirmed = window.confirm(
      "Ви впевнені, що хочете видалити цей проєкт? Усі його завдання, учасники та коментарі також будуть видалені."
    );

    if (!confirmed) {
      event.preventDefault();
    }
  }

  return (
    <form action={deleteProject} onSubmit={handleSubmit}>
      <input
        type="hidden"
        name="projectId"
        value={projectId}
      />

      <button
        type="submit"
        className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
      >
        Видалити
      </button>
    </form>
  );
}