"use server";

import bcrypt from "bcryptjs";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser, destroySession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { newPasswordSchema } from "@/lib/password-policy";

const schema = z.object({
  name: z.string().trim().min(2, "Введіть ім’я користувача.").max(100, "Ім’я має містити не більше 100 символів."),
  email: z.string().trim().toLowerCase().max(254, "Адреса надто довга.").email("Некоректна електронна пошта."),
  password: newPasswordSchema,
  role: z.enum(["ADMIN", "MANAGER", "EXECUTOR"]),
});

export type CreateUserState = { success: boolean; message: string };

export async function createUser(
  _previousState: CreateUserState,
  formData: FormData,
): Promise<CreateUserState> {
  const currentUser = await requireUser();
  if (currentUser.role !== "ADMIN") {
    return { success: false, message: "Створювати користувачів може лише адміністратор." };
  }

  const result = schema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
  });

  if (!result.success) {
    return { success: false, message: result.error.issues[0].message };
  }

  const { name, email, password, role } = result.data;
  try {
    await prisma.user.create({
      data: { name, email, passwordHash: await bcrypt.hash(password, 12), role },
      select: { id: true },
    });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return { success: false, message: "Користувач із такою електронною поштою вже існує." };
    }
    console.error("TaskFlow: error creating user");
    return { success: false, message: "Не вдалося створити користувача." };
  }

  revalidatePath("/team");
  revalidatePath("/projects");
  revalidatePath("/tasks");
  return { success: true, message: "Користувача створено. Він може увійти до TaskFlow." };
}

const editSchema = schema.omit({ password: true }).extend({
  id: z.string().min(1).max(128),
  updatedAt: z.iso.datetime(),
  password: newPasswordSchema.optional(),
});

export async function updateUser(formData: FormData): Promise<CreateUserState> {
  const actor = await requireUser();
  const denied = { success: false, message: "Редагувати профілі може лише адміністратор." };
  if (actor.role !== "ADMIN") return denied;

  const reset = formData.get("resetPassword") === "on";
  const result = editSchema.safeParse({
    id: formData.get("id"),
    updatedAt: formData.get("updatedAt"),
    name: formData.get("name"),
    email: formData.get("email"),
    role: formData.get("role"),
    password: reset ? formData.get("password") : undefined,
  });
  if (!result.success) {
    return { success: false, message: result.error.issues[0].message };
  }

  const { id, updatedAt, name, email, role, password } = result.data;
  const self = actor.id === id;
  if (self && role !== "ADMIN") {
    return { success: false, message: "Ви не можете змінити власну роль адміністратора." };
  }
  if (self && reset) {
    return { success: false, message: "Змініть власний пароль у розділі «Профіль»." };
  }
  if (reset && password !== formData.get("confirmPassword")) {
    return { success: false, message: "Паролі не збігаються." };
  }

  const stale = {
    success: false,
    message: "Цей профіль уже змінили або видалили. Оновіть сторінку та повторіть спробу.",
  };
  let signOut = false;
  try {
    const passwordHash = password ? await bcrypt.hash(password, 12) : undefined;
    const outcome = await prisma.$transaction(async (tx) => {
      // Lock both rows in the same order even if two admins edit each other.
      const users = await tx.$queryRaw<Array<{
        id: string; role: string; email: string; name: string; updatedAt: Date;
      }>>`
        SELECT "id", "role"::text, "email", "name", "updatedAt" FROM "User"
        WHERE "id" IN (${actor.id}, ${id}) ORDER BY "id" FOR UPDATE
      `;
      if (users.find((row) => row.id === actor.id)?.role !== "ADMIN") return "denied";
      const target = users.find((row) => row.id === id);
      if (!target || target.updatedAt.toISOString() !== updatedAt) return "stale";

      const revoke = target.email !== email || target.role !== role || reset;
      if (!revoke && target.name === name) return "unchanged";

      await tx.user.update({
        where: { id },
        data: { name, email, role, ...(passwordHash ? { passwordHash } : {}) },
        select: { id: true },
      });
      if (revoke) await tx.session.deleteMany({ where: { userId: id } });
      return self && revoke ? "signOut" : "saved";
    });

    if (outcome === "denied") return denied;
    if (outcome === "stale") return stale;
    if (outcome === "unchanged") return { success: true, message: "Змін немає" };
    signOut = outcome === "signOut";
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return { success: false, message: "Ця електронна адреса вже належить іншому користувачу." };
    }
    console.error("TaskFlow: failed to update user");
    return { success: false, message: "Не вдалося зберегти профіль. Повторіть спробу." };
  }

  revalidatePath("/", "layout");
  if (signOut) {
    await destroySession();
    redirect("/login");
  }
  return { success: true, message: "Збережено" };
}
