"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { createSession, destroySession, requireUser } from "@/lib/auth";
import { currentPasswordSchema, newPasswordSchema } from "@/lib/password-policy";
import { resetLoginAttempts, takeLoginAttempt } from "@/lib/login-limit";

const schema = z.object({
  email: z.string().trim().toLowerCase().max(254).email(),
  password: currentPasswordSchema,
});

export type LoginState = { message: string };

// bcrypt comparison is also performed for an unknown email.
const dummyHash = "$2b$10$gcXHfvf7zTtPsk2Ln1C/rOfwkNzMhklHgRvTtOl.evHJEm13C7Gha";

export async function login(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const result = schema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!result.success) {
    return { message: "Введіть коректну електронну пошту та пароль." };
  }

  const { email, password } = result.data;

  try {
    if (!(await takeLoginAttempt(email))) {
      return { message: "Забагато спроб входу. Спробуйте ще раз через 15 хвилин." };
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, passwordHash: true },
    });
    const matches = await bcrypt.compare(password, user?.passwordHash ?? dummyHash);

    if (!user || !matches) {
      return { message: "Неправильна електронна пошта або пароль." };
    }

    await resetLoginAttempts(email);
    if (!(await createSession(user.id, user.passwordHash, email))) {
      return { message: "Неправильна електронна пошта або пароль." };
    }
  } catch {
    // Do not log credentials, hashes or session tokens.
    console.error("TaskFlow: error during login");
    return { message: "Не вдалося увійти. Спробуйте пізніше." };
  }

  redirect("/dashboard");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}


const changePasswordSchema = z.object({
  currentPassword: currentPasswordSchema,
  newPassword: newPasswordSchema,
  confirmPassword: z.string(),
}).refine((value) => value.newPassword === value.confirmPassword, {
  message: "Нові паролі не збігаються.",
  path: ["confirmPassword"],
});

export async function changePassword(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const user = await requireUser();

  const result = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!result.success) {
    return { message: result.error.issues[0].message };
  }

  const attemptId = "password-change:" + user.id;
  try {
    if (!(await takeLoginAttempt(attemptId))) {
      return { message: "Забагато спроб. Спробуйте через 15 хвилин." };
    }

    const credentials = await prisma.user.findUnique({
      where: { id: user.id },
      select: { passwordHash: true },
    });
    if (!credentials || !(await bcrypt.compare(result.data.currentPassword, credentials.passwordHash))) {
      return { message: "Поточний пароль неправильний." };
    }
    if (result.data.newPassword === result.data.currentPassword) {
      return { message: "Новий пароль має відрізнятися від поточного." };
    }

    const passwordHash = await bcrypt.hash(result.data.newPassword, 12);
    const changed = await prisma.$transaction(async (tx) => {
      const updated = await tx.user.updateMany({
        where: { id: user.id, passwordHash: credentials.passwordHash },
        data: { passwordHash },
      });
      if (updated.count !== 1) return false;
      await tx.session.deleteMany({ where: { userId: user.id } });
      return true;
    });
    if (!changed) {
      return { message: "Пароль уже змінено. Увійдіть знову." };
    }
    await resetLoginAttempts(attemptId);
    await destroySession();
  } catch {
    console.error("TaskFlow: error changing password");
    return { message: "Не вдалося змінити пароль. Спробуйте пізніше." };
  }

  redirect("/login");
}
