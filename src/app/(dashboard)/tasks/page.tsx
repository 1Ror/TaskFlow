import { prisma } from "@/lib/prisma";
import TaskManager from "@/components/tasks/task-manager";
import { requireUser } from "@/lib/auth";
import { canChangeTaskStatus } from "@/lib/permissions";

export const instant = false;

export default async function TasksPage() {
  const user = await requireUser();

  // Перевірка поточного користувача
  console.log("Поточний користувач:", {
    id: user.id,
    role: user.role,
  });

  const [tasks, projects, users] = await Promise.all([
    prisma.task.findMany({
      include: {
        project: {
          select: {
            id: true,
            name: true,
          },
        },

        assignee: {
          select: {
            id: true,
            name: true,
          },
        },

        creator: {
          select: {
            name: true,
          },
        },

        _count: {
          select: {
            comments: true,
          },
        },
      },

      orderBy: [
        { deadline: "asc" },
        { createdAt: "desc" },
      ],
    }),

    prisma.project.findMany({
      select: {
        id: true,
        name: true,
        ownerId: true,
      },

      orderBy: {
        name: "asc",
      },
    }),

    prisma.user.findMany({
      select: {
        id: true,
        name: true,
      },

      orderBy: {
        name: "asc",
      },
    }),
  ]);

  // Перевірка прав зміни статусів завдань
  console.table(
    tasks.map((task) => ({
      task: task.title,
      assigneeId: task.assignee?.id ?? null,
      currentUserId: user.id,
      role: user.role,
      canChangeStatus: canChangeTaskStatus(
        user,
        task.assignee?.id ?? null,
      ),
    }))
  );

  // Підготовка даних для клієнтського компонента
  const taskItems = tasks.map((task) => ({
    id: task.id,

    title: task.title,

    description: task.description,

    status: task.status,

    priority: task.priority,

    deadline:
      task.deadline?.toISOString().slice(0, 10) ?? null,

    project: task.project,

    assignee: task.assignee,

    creatorName: task.creator.name,

    commentsCount: task._count.comments,
  }));

  return (
    <TaskManager
      currentUser={{
        id: user.id,
        role: user.role,
      }}
      today={new Date().toISOString().slice(0, 10)}
      tasks={taskItems}
      projects={projects}
      users={users}
    />
  );
}