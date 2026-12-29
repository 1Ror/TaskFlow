export const statistics = [
  {
    title: "Усього проєктів",
    value: 12,
    description: "Активні проєкти",
    color: "blue",
  },
  {
    title: "Усього завдань",
    value: 48,
    description: "Усі завдання",
    color: "purple",
  },
  {
    title: "Виконано",
    value: 32,
    description: "Завдання завершено",
    color: "green",
  },
  {
    title: "Очікують",
    value: 16,
    description: "Потребують уваги",
    color: "orange",
  },
] as const;

export const projects = [
  {
    id: 1,
    name: "Розробка вебсайту",
    description: "Створення корпоративного вебсайту",
    progress: 75,
    tasks: 15,
    color: "bg-blue-500",
  },
  {
    id: 2,
    name: "Мобільний застосунок",
    description: "Розробка мобільної платформи",
    progress: 45,
    tasks: 20,
    color: "bg-purple-500",
  },
  {
    id: 3,
    name: "CRM система",
    description: "Система управління клієнтами",
    progress: 90,
    tasks: 13,
    color: "bg-green-500",
  },
];

export const tasks = [
  {
    id: 1,
    title: "Створити дизайн головної сторінки",
    project: "Розробка вебсайту",
    status: "В процесі",
    priority: "Високий",
    deadline: "12.11.2026",
  },
  {
    id: 2,
    title: "Налаштувати базу даних",
    project: "CRM система",
    status: "Очікує",
    priority: "Середній",
    deadline: "14.11.2026",
  },
  {
    id: 3,
    title: "Реалізувати авторизацію",
    project: "Мобільний застосунок",
    status: "Завершено",
    priority: "Високий",
    deadline: "10.11.2026",
  },
];