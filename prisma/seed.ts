
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({
  adapter,
});

async function main() {
  console.log("Починаємо заповнення бази даних...");

  // Видаляємо попередні тестові дані
  await prisma.comment.deleteMany();
  await prisma.task.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  // Створюємо пароль для тестових користувачів
  const password = await bcrypt.hash("TaskFlow123!", 10);

  // Створюємо користувачів
  const admin = await prisma.user.create({
    data: {
      name: "Адміністратор",
      email: "admin@taskflow.com",
      passwordHash: password,
      role: "ADMIN",
    },
  });

  const manager = await prisma.user.create({
    data: {
      name: "Менеджер",
      email: "manager@taskflow.com",
      passwordHash: password,
      role: "MANAGER",
    },
  });

  const executor = await prisma.user.create({
    data: {
      name: "Виконавець",
      email: "executor@taskflow.com",
      passwordHash: password,
      role: "EXECUTOR",
    },
  });

  const project1 = await prisma.project.create({
  data: {
    name: "Розробка вебсайту",
    description: "Створення корпоративного вебсайту",
    owner: {
      connect: {
        id: admin.id,
      },
    },
  },
});

  const project2 = await prisma.project.create({
  data: {
    name: "Мобільний застосунок",
    description: "Розробка мобільної платформи",
    owner: {
      connect: {
        id: manager.id,
      },
    },
  },
});

  // Додаємо учасників до проєктів
  await prisma.projectMember.createMany({
    data: [
      { userId: admin.id, projectId: project1.id },
      { userId: manager.id, projectId: project1.id },
      { userId: executor.id, projectId: project1.id },
      { userId: manager.id, projectId: project2.id },
      { userId: executor.id, projectId: project2.id },
    ],
  });

  // Створюємо завдання
  await prisma.task.createMany({
    data: [
      {
        title: "Створити дизайн головної сторінки",
        description: "Підготувати макет головної сторінки сайту",
        status: "IN_PROGRESS",
        priority: "HIGH",
        projectId: project1.id,
        creatorId: manager.id,
        assigneeId: executor.id,
        deadline: new Date("2026-11-20"),
      },
      {
        title: "Налаштувати базу даних",
        description: "Створити структуру PostgreSQL",
        status: "TODO",
        priority: "MEDIUM",
        projectId: project1.id,
        creatorId: manager.id,
        assigneeId: executor.id,
        deadline: new Date("2026-11-22"),
      },
      {
        title: "Реалізувати авторизацію",
        description: "Додати систему входу користувачів",
        status: "DONE",
        priority: "HIGH",
        projectId: project2.id,
        creatorId: manager.id,
        assigneeId: executor.id,
        deadline: new Date("2026-11-15"),
      },
    ],
  });

  console.log("Базу даних успішно заповнено!");
  console.log("Створено 3 користувачів, 2 проєкти та 3 завдання.");
}

main()
  .catch((error) => {
    console.error("Помилка заповнення бази:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
