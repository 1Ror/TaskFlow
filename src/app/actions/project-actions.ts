
"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { canManageWorkspace } from "@/lib/permissions";

const projectSchema = z.object({
  name: z.string().trim().min(2, "Назва має містити щонайменше 2 символи"),
  description: z.string().trim(),
  ownerId: z.string().min(1, "Оберіть власника проєкту"),
});

export type CreateProjectState = {
  success: boolean;
  message: string;
};

export async function createProject(
  _prevState: CreateProjectState,
  formData: FormData
): Promise<CreateProjectState> {
  const user = await requireUser();
  if (!canManageWorkspace(user.role)) {
    return { success: false, message: "Недостатньо прав для створення проєкту." };
  }

  const result = projectSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") || "",
    ownerId: formData.get("ownerId"),
  });

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  const { name, description, ownerId } = result.data;

  try {
    const owner = await prisma.user.findUnique({
      where: { id: ownerId },
      select: { id: true },
    });

    if (!owner) {
      return {
        success: false,
        message: "Обраного користувача не знайдено.",
      };
    }

    await prisma.project.create({
      data: {
        name,
        description: description || null,
        ownerId,
      },
    });

    revalidatePath("/projects");
    revalidatePath("/dashboard");

    return {
      success: true,
      message: "Проєкт успішно створено!",
    };
  } catch (error) {
    console.error("Помилка створення проєкту:", error);

    return {
      success: false,
      message: "Не вдалося створити проєкт.",
    };
  }
}

export async function deleteProject(formData: FormData) {
  const user = await requireUser();
  if (!canManageWorkspace(user.role)) {
    throw new Error("Недостатньо прав для видалення проєкту.");
  }

  const projectId = formData.get("projectId");

  if (typeof projectId !== "string" || !projectId) {
    return;
  }

  try {
    await prisma.project.delete({
      where: {
        id: projectId,
      },
    });

    revalidatePath("/projects");
    revalidatePath("/dashboard");

  } catch (error) {
    console.error("Помилка видалення проєкту:", error);
    throw new Error("Не вдалося видалити проєкт.");
  }
}
