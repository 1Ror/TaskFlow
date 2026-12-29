import type { Role } from "@/generated/prisma/enums";

export const roleLabels: Record<Role, string> = {
  ADMIN: "Адміністратор",
  MANAGER: "Менеджер",
  EXECUTOR: "Виконавець",
};

// Права керування робочим простором
export function canManageWorkspace(role: Role): boolean {
  return role === "ADMIN" || role === "MANAGER";
}

// Права зміни статусу завдання
export function canChangeTaskStatus(
  user: { id: string; role: Role },
  assigneeId: string | null,
): boolean {
  if (canManageWorkspace(user.role)) {
    return true;
  }

  if (user.role === "EXECUTOR") {
    return assigneeId === user.id;
  }

  return false;
}