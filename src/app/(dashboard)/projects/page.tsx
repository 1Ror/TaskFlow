
export const instant = false;

import DeleteProjectButton from "@/components/projects/delete-project-button";
import { prisma } from "@/lib/prisma";
import ProjectForm from "@/components/projects/project-form";
import { requireUser } from "@/lib/auth";
import { canManageWorkspace } from "@/lib/permissions";

export default async function ProjectsPage() {
  const user = await requireUser();
  const canManage = canManageWorkspace(user.role);
  const [projects, users] = await Promise.all([
    prisma.project.findMany({
      include: {
        owner: {
          select: { name: true },
        },
        tasks: {
          select: { status: true },
        },
        _count: {
          select: { members: true },
        },
      },
      orderBy: {
        updatedAt: "desc",
      },
    }),

    prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
      },
      orderBy: {
        name: "asc",
      },
    }),
  ]);

  const colors = [
    "bg-blue-500",
    "bg-purple-500",
    "bg-green-500",
    "bg-orange-500",
  ];

  return (
    <div className="space-y-8">
      <section className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Проєкти
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Усі проєкти команди
          </p>
        </div>

        <span className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white">
          Усього: {projects.length}
        </span>
      </section>

      {/* Форма створення проєкту */}
      {canManage && <ProjectForm users={users} />}

      {/* Список проєктів */}
      <section>
        <h2 className="mb-5 text-lg font-bold text-slate-900">
          Усі проєкти
        </h2>

        {projects.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
            <h3 className="font-semibold text-slate-800">
              Проєктів поки немає
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              {canManage ? "Створи перший проєкт за допомогою форми вище." : "Проєкти з’являться після створення адміністратором або менеджером."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-3">
            {projects.map((project, index) => {
              const totalTasks = project.tasks.length;

              const doneTasks = project.tasks.filter(
                (task) => task.status === "DONE"
              ).length;

              const progress =
                totalTasks === 0
                  ? 0
                  : Math.round((doneTasks / totalTasks) * 100);

              return (
                <article
                  key={project.id}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`h-3 w-3 rounded-full ${
                        colors[index % colors.length]
                      }`}
                    />

                    <span className="text-sm font-semibold text-slate-600">
                      {progress}% виконано
                    </span>
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-slate-800">
                    {project.name}
                  </h3>

                  <p className="mt-2 min-h-10 text-sm text-slate-500">
                    {project.description || "Опис відсутній"}
                  </p>

                  <div className="mt-5">
                    <div className="mb-2 flex justify-between text-xs text-slate-500">
                      <span>Прогрес виконання</span>
                      <span>
                        {doneTasks} / {totalTasks}
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${
                          colors[index % colors.length]
                        }`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-5 flex justify-between border-t border-slate-100 pt-4 text-sm">
                    <span className="text-slate-500">
                      Завдань:{" "}
                      <span className="font-semibold text-slate-800">
                        {totalTasks}
                      </span>
                    </span>

                    <span className="text-slate-500">
                      Учасників:{" "}
                      <span className="font-semibold text-slate-800">
                        {project._count.members}
                      </span>
                    </span>
                  </div>

                  <p className="mt-4 text-xs text-slate-500">
                    Власник: {project.owner.name}
                  </p>
                  {canManage && (
                    <div className="mt-4 flex justify-end">
                      <DeleteProjectButton projectId={project.id} />
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
