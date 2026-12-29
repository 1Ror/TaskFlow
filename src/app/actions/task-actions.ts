"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { canManageWorkspace } from "@/lib/permissions";

const taskSchema = z.object({
  title: z.string().trim().min(
    2,
    "Назва має містити щонайменше 2 символи"
  ),

  description: z.string().trim(),

  projectId: z.string().min(
    1,
    "Оберіть проєкт"
  ),

  assigneeId: z.string(),

  priority: z.enum([
    "LOW",
    "MEDIUM",
    "HIGH",
    "URGENT"
  ]),

  deadline: z.string(),
});

export type TaskActionState = {
  success: boolean;
  message: string;
};

// Оновлення сторінок

function refreshTaskPages() {
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
  revalidatePath("/projects");
}

// Створення завдання

export async function createTask(
  _prevState: TaskActionState,
  formData: FormData
): Promise<TaskActionState> {
  const user = await requireUser();

  if (!canManageWorkspace(user.role)) {
    return {
      success: false,
      message: "Недостатньо прав для створення завдання.",
    };
  }

  const parsed = taskSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") || "",
    projectId: formData.get("projectId"),
    assigneeId: formData.get("assigneeId") || "",
    priority: formData.get("priority"),
    deadline: formData.get("deadline") || "",
  });

  if (!parsed.success) {
    return {
      success: false,
      message:
        parsed.error.issues[0]?.message ||
        "Перевірте введені дані.",
    };
  }

  const {
    title,
    description,
    projectId,
    assigneeId,
    priority,
    deadline,
  } = parsed.data;

  const deadlineDate = deadline
    ? new Date(deadline)
    : null;

  if (
    deadlineDate &&
    Number.isNaN(deadlineDate.getTime())
  ) {
    return {
      success: false,
      message: "Некоректний термін виконання.",
    };
  }

  try {
    const project = await prisma.project.findUnique({
      where: {
        id: projectId,
      },
    });

    if (!project) {
      return {
        success: false,
        message: "Проєкт не знайдено.",
      };
    }

    if (assigneeId) {
      const assignee = await prisma.user.findUnique({
        where: {
          id: assigneeId,
        },
      });

      if (!assignee) {
        return {
          success: false,
          message: "Виконавця не знайдено.",
        };
      }
    }

    await prisma.task.create({
      data: {
        title,
        description: description || null,
        projectId,
        assigneeId: assigneeId || null,
        creatorId: user.id,
        priority,
        status: "TODO",
        deadline: deadlineDate,
      },
    });
  } catch (error) {
    console.error("Помилка створення завдання:", error);

    return {
      success: false,
      message: "Не вдалося створити завдання.",
    };
  }

  refreshTaskPages();

  return {
    success: true,
    message: "Завдання успішно створено.",
  };
}

// Зміна статусу завдання

export async function updateTaskStatus(
  formData: FormData
) {
  const user = await requireUser();

  const taskId = formData.get("taskId");
  const status = formData.get("status");

  if (
    typeof taskId !== "string" ||
    !taskId ||
    typeof status !== "string"
  ) {
    return;
  }

  const allowedStatuses = [
    "TODO",
    "IN_PROGRESS",
    "IN_REVIEW",
    "DONE",
  ];

  if (!allowedStatuses.includes(status)) {
    throw new Error("Некоректний статус завдання.");
  }

  const result = await prisma.task.updateMany({
    where: {
      id: taskId,

      ...(canManageWorkspace(user.role)
        ? {}
        : { assigneeId: user.id }),
    },

    data: {
      status: status as
        | "TODO"
        | "IN_PROGRESS"
        | "IN_REVIEW"
        | "DONE",
    },
  });

  if (result.count === 0) {
    throw new Error(
      "Завдання не знайдено або недостатньо прав."
    );
  }

  refreshTaskPages();
}

// Зміна виконавця завдання

export async function updateTaskAssignee(
  formData: FormData
) {
  const user = await requireUser();

  if (!canManageWorkspace(user.role)) {
    throw new Error(
      "Недостатньо прав для зміни виконавця."
    );
  }

  const taskId = formData.get("taskId");
  const assigneeId = formData.get("assigneeId");

  if (
    typeof taskId !== "string" ||
    !taskId ||
    typeof assigneeId !== "string"
  ) {
    return;
  }

  const task = await prisma.task.findUnique({
    where: {
      id: taskId,
    },
    select: {
      id: true,
    },
  });

  if (!task) {
    throw new Error("Завдання не знайдено.");
  }

  if (assigneeId) {
    const assignee = await prisma.user.findUnique({
      where: {
        id: assigneeId,
      },
      select: {
        id: true,
      },
    });

    if (!assignee) {
      throw new Error("Виконавця не знайдено.");
    }
  }

  await prisma.task.update({
    where: {
      id: taskId,
    },

    data: {
      assigneeId: assigneeId || null,
    },
  });

  refreshTaskPages();
}

// Видалення завдання

export async function deleteTask(
  formData: FormData
) {
  const user = await requireUser();

  if (!canManageWorkspace(user.role)) {
    throw new Error(
      "Недостатньо прав для видалення завдання."
    );
  }

  const taskId = formData.get("taskId");

  if (
    typeof taskId !== "string" ||
    !taskId
  ) {
    return;
  }

  await prisma.task.delete({
    where: {
      id: taskId,
    },
  });

  refreshTaskPages();
}