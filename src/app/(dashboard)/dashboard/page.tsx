
export const instant = false;

import StatCard from "@/components/dashboard/stat-card";
import ProjectCard from "@/components/dashboard/project-card";
import TaskList from "@/components/dashboard/task-list";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";

export default async function DashboardPage() {
  await requireUser();
  const [
    projectCount,
    taskCount,
    completedTaskCount,
    projects,
    recentTasks,
  ] = await Promise.all([
    prisma.project.count(),

    prisma.task.count(),

    prisma.task.count({
      where: { status: "DONE" },
    }),

    prisma.project.findMany({
      include: {
        tasks: {
          select: {
            status: true,
          },
        },
      },
      orderBy: {
        updatedAt: "desc",
      },
      take: 3,
    }),

    prisma.task.findMany({
      include: {
        project: {
          select: {
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
    }),
  ]);

  const statistics = [
    {
      title: "Усього проєктів",
      value: projectCount,
      description: "Активні проєкти",
      color: "blue",
    },
    {
      title: "Усього завдань",
      value: taskCount,
      description: "Усі завдання",
      color: "purple",
    },
    {
      title: "Виконано",
      value: completedTaskCount,
      description: "Завдання завершено",
      color: "green",
    },
    {
      title: "Очікують",
      value: taskCount - completedTaskCount,
      description: "Потребують уваги",
      color: "orange",
    },
  ] as const;

  const statusLabels: Record<string, string> = {
    TODO: "Очікує",
    IN_PROGRESS: "В процесі",
    IN_REVIEW: "На перевірці",
    DONE: "Завершено",
  };

  const priorityLabels: Record<string, string> = {
    LOW: "Низький",
    MEDIUM: "Середній",
    HIGH: "Високий",
    URGENT: "Терміновий",
  };

  const projectColors = [
    "bg-blue-500",
    "bg-purple-500",
    "bg-green-500",
  ];

  const projectCards = projects.map((project, index) => {
    const totalTasks = project.tasks.length;

    const doneTasks = project.tasks.filter(
      (task) => task.status === "DONE"
    ).length;

    const progress =
      totalTasks === 0
        ? 0
        : Math.round((doneTasks / totalTasks) * 100);

    return {
      id: project.id,
      name: project.name,
      description:
        project.description || "Опис відсутній",
      progress,
      tasks: totalTasks,
      color: projectColors[index % projectColors.length],
    };
  });

  const taskItems = recentTasks.map((task) => ({
    id: task.id,
    title: task.title,
    project: task.project.name,
    status: statusLabels[task.status] ?? task.status,
    priority: priorityLabels[task.priority] ?? task.priority,
    deadline: task.deadline
      ? task.deadline.toLocaleDateString("uk-UA")
      : "Без терміну",
  }));

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-bold text-slate-900">
          Dashboard
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Огляд твоєї робочої діяльності
        </p>
      </section>

      <section>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {statistics.map((stat) => (
            <StatCard key={stat.title} {...stat} />
          ))}
        </div>
      </section>

      <section>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            Мої проєкти
          </h2>

          <span className="text-sm text-blue-600">
            Усього: {projectCount}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {projectCards.map((project) => (
            <ProjectCard key={project.id} {...project} />
          ))}
        </div>

        {projects.length === 0 && (
          <p className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
            Проєктів поки немає.
          </p>
        )}
      </section>

      <section>
        <div className="mb-5">
          <h2 className="text-lg font-bold text-slate-900">
            Останні завдання
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Список останніх створених завдань
          </p>
        </div>

        <TaskList tasks={taskItems} />
      </section>
    </div>
  );
}
