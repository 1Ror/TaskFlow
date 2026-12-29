
"use client";

import {
  useActionState,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";

import { useFormStatus } from "react-dom";
import type { Role } from "@/generated/prisma/enums";
import { canChangeTaskStatus, canManageWorkspace } from "@/lib/permissions";

import {
  createTask,
  deleteTask,
  updateTaskStatus,
  updateTaskAssignee,
  type TaskActionState
} from "@/app/actions/task-actions";

import {
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock3,
  ListTodo,
  MessageSquare,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  X
} from "lucide-react";

type Project = {
  id: string;
  name: string;
  ownerId: string;
};

type User = {
  id: string;
  name: string;
};

type Task = {
  id: string;
  title: string;
  description: string | null;
  status: "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  deadline: string | null;
  project: {
    id: string;
    name: string;
  };
  assignee: {
    id: string;
    name: string;
  } | null;
  creatorName: string;
  commentsCount: number;
};

const initialState: TaskActionState = {
  success: false,
  message: ""
};

const statuses = [
  {
    value: "TODO",
    label: "Очікує",
    color: "bg-slate-100 text-slate-700"
  },
  {
    value: "IN_PROGRESS",
    label: "В процесі",
    color: "bg-blue-50 text-blue-700"
  },
  {
    value: "IN_REVIEW",
    label: "На перевірці",
    color: "bg-violet-50 text-violet-700"
  },
  {
    value: "DONE",
    label: "Завершено",
    color: "bg-emerald-50 text-emerald-700"
  }
] as const;

const priorities = [
  {
    value: "LOW",
    label: "Низький",
    color: "text-slate-500"
  },
  {
    value: "MEDIUM",
    label: "Середній",
    color: "text-blue-600"
  },
  {
    value: "HIGH",
    label: "Високий",
    color: "text-orange-600"
  },
  {
    value: "URGENT",
    label: "Терміновий",
    color: "text-red-600"
  }
] as const;


// Кнопка створення завдання

function SubmitButton({
  disabled
}: {
  disabled: boolean
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending || disabled}
      className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {pending ? "Збереження..." : "Створити завдання"}
    </button>
  );
}


// Форма створення завдання

function CreateTaskForm({
  today,
  projects,
  users,
  onClose
}: {
  today: string;
  projects: Project[];
  users: User[];
  onClose: () => void;
}) {
  const [state, action] = useActionState(
    createTask,
    initialState
  );

  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
      onClose();
    }
  }, [state, onClose]);

  return (
    <form
      ref={formRef}
      action={action}
      className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Нове завдання
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Заповніть основну інформацію про завдання
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Закрити"
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X size={19} />
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">

        <label className="md:col-span-2">
          <span className="mb-1.5 block text-sm font-medium text-slate-700">
            Назва завдання *
          </span>

          <input
            name="title"
            required
            minLength={2}
            placeholder="Наприклад, Підготувати макет головної сторінки"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </label>

        <label className="md:col-span-2">
          <span className="mb-1.5 block text-sm font-medium text-slate-700">
            Опис
          </span>

          <textarea
            name="description"
            rows={3}
            placeholder="Деталі та очікуваний результат..."
            className="w-full resize-y rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </label>

        <label>
          <span className="mb-1.5 block text-sm font-medium text-slate-700">
            Проєкт *
          </span>

          <select
            name="projectId"
            required
            defaultValue=""
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="" disabled>
              Оберіть проєкт
            </option>

            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="mb-1.5 block text-sm font-medium text-slate-700">
            Виконавець
          </span>

          <select
            name="assigneeId"
            defaultValue=""
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="">
              Не призначено
            </option>

            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="mb-1.5 block text-sm font-medium text-slate-700">
            Пріоритет
          </span>

          <select
            name="priority"
            defaultValue="MEDIUM"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            {priorities.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="mb-1.5 block text-sm font-medium text-slate-700">
            Термін виконання
          </span>

          <input
            type="date"
            name="deadline"
            min={today}
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
          />
        </label>

      </div>

      {state.message && (
        <p
          className={`text-sm ${
            state.success
              ? "text-emerald-600"
              : "text-red-600"
          }`}
        >
          {state.message}
        </p>
      )}

      <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">

        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Скасувати
        </button>

        <SubmitButton disabled={projects.length === 0} />

      </div>

      {projects.length === 0 && (
        <p className="text-sm text-red-600">
          Спочатку створіть хоча б один проєкт.
        </p>
      )}

    </form>
  );
}


// Основний компонент управління завданнями

export default function TaskManager({
  currentUser,
  today,
  tasks,
  projects,
  users
}: {
  currentUser: { id: string; role: Role };
  today: string;
  tasks: Task[];
  projects: Project[];
  users: User[];
}) {

  const canManage = canManageWorkspace(currentUser.role);
  const [showForm, setShowForm] = useState(false);

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] = useState("ALL");

  const [priorityFilter, setPriorityFilter] = useState("ALL");

  const [projectFilter, setProjectFilter] = useState("ALL");


  // Пошук та фільтрація завдань

  const filteredTasks = useMemo(
    () =>
      tasks.filter((task) => {

        const query = search.toLocaleLowerCase("uk");

        const matchesSearch =
          !query ||
          [
            task.title,
            task.description ?? "",
            task.project.name,
            task.assignee?.name ?? ""
          ].some((value) =>
            value.toLocaleLowerCase("uk").includes(query)
          );

        return (
          matchesSearch &&
          (statusFilter === "ALL" || task.status === statusFilter) &&
          (priorityFilter === "ALL" || task.priority === priorityFilter) &&
          (projectFilter === "ALL" || task.project.id === projectFilter)
        );
      }),
    [
      tasks,
      search,
      statusFilter,
      priorityFilter,
      projectFilter
    ]
  );


  // Розрахунок статистики

  const completed = tasks.filter(
    (task) => task.status === "DONE"
  ).length;

  const inProgress = tasks.filter(
    (task) => task.status === "IN_PROGRESS"
  ).length;

  const overdue = tasks.filter(
    (task) =>
      task.deadline &&
      task.deadline < today &&
      task.status !== "DONE"
  ).length;


  const stats = [
    {
      label: "Усього завдань",
      value: tasks.length,
      icon: ListTodo,
      tone: "bg-blue-50 text-blue-600"
    },
    {
      label: "В процесі",
      value: inProgress,
      icon: Clock3,
      tone: "bg-violet-50 text-violet-600"
    },
    {
      label: "Завершено",
      value: completed,
      icon: CheckCircle2,
      tone: "bg-emerald-50 text-emerald-600"
    },
    {
      label: "Прострочено",
      value: overdue,
      icon: CalendarDays,
      tone: "bg-red-50 text-red-600"
    }
  ];


  return (
    <div className="space-y-7">

      {/* Заголовок вкладки */}

      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Завдання
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            {canManage ? "Створюйте, розподіляйте та відстежуйте виконання завдань команди" : "Переглядайте завдання команди та оновлюйте статус призначених вам завдань"}
          </p>
        </div>

        {canManage && <button
          onClick={() => setShowForm((value) => !value)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus size={18} />

          {showForm ? "Закрити форму" : "Нове завдання"}
        </button>}

      </section>


      {/* Статистика */}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {stats.map(({ label, value, icon: Icon, tone }) => (

          <div
            key={label}
            className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >

            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl ${tone}`}
            >
              <Icon size={21} />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                {label}
              </p>

              <p className="mt-0.5 text-2xl font-bold text-slate-900">
                {value}
              </p>
            </div>

          </div>

        ))}

      </section>


      {/* Форма створення */}

      {canManage && showForm && (
        <CreateTaskForm
          today={today}
          projects={projects}
          users={users}
          onClose={() => setShowForm(false)}
        />
      )}


      {/* Список завдань */}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-100 p-5">

          <div className="mb-4 flex items-center justify-between gap-3">

            <div>
              <h2 className="font-bold text-slate-900">
                Усі завдання
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Знайдено: {filteredTasks.length} з {tasks.length}
              </p>
            </div>

            <SlidersHorizontal
              size={19}
              className="text-slate-400"
            />

          </div>


          {/* Панель пошуку та фільтрів */}

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">

            <div className="relative xl:col-span-1">

              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Пошук завдань..."
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
              />

            </div>


            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-blue-500"
            >

              <option value="ALL">
                Усі статуси
              </option>

              {statuses.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}

            </select>


            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-blue-500"
            >

              <option value="ALL">
                Усі пріоритети
              </option>

              {priorities.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}

            </select>


            <select
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-blue-500"
            >

              <option value="ALL">
                Усі проєкти
              </option>

              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}

            </select>

          </div>

        </div>


        {/* Відображення завдань */}

        {filteredTasks.length === 0 ? (

          <div className="px-6 py-16 text-center">

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Circle size={23} />
            </div>

            <h3 className="mt-4 font-semibold text-slate-800">
              {tasks.length
                ? "Завдань не знайдено"
                : "Завдань поки немає"}
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {tasks.length
                ? "Спробуйте змінити параметри пошуку або фільтри."
                : canManage ? "Створіть перше завдання, щоб почати роботу." : "Завдання ще не створено."}
            </p>

            {canManage && !tasks.length && (
              <button
                onClick={() => setShowForm(true)}
                className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                Створити завдання
              </button>
            )}

          </div>

        ) : (

          <div className="divide-y divide-slate-100">

            {filteredTasks.map((task) => {

              const status = statuses.find(
                (s) => s.value === task.status
              )!;

              const priority = priorities.find(
                (p) => p.value === task.priority
              )!;

              const isOverdue =
                !!task.deadline &&
                task.deadline < today &&
                task.status !== "DONE";


              return (

                <article
                  key={task.id}
                  className="grid gap-4 px-5 py-5 transition hover:bg-slate-50/70 lg:grid-cols-[minmax(0,1fr)_170px_150px_40px] lg:items-center"
                >

                  {/* Основна інформація */}

                  <div className="min-w-0">

                    <div className="flex flex-wrap items-center gap-2">

                      <h3
                        className={`font-semibold ${
                          task.status === "DONE"
                            ? "text-slate-400 line-through"
                            : "text-slate-900"
                        }`}
                      >
                        {task.title}
                      </h3>

                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${status.color}`}
                      >
                        {status.label}
                      </span>

                    </div>


                    {task.description && (
                      <p className="mt-1 line-clamp-1 text-sm text-slate-500">
                        {task.description}
                      </p>
                    )}


                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">

                      <span className="font-medium text-slate-600">
                        {task.project.name}
                      </span>

                      <span className={priority.color}>
                        Пріоритет: {priority.label.toLowerCase()}
                      </span>

                      {canManage ? (
                        <form
                          key={`${task.id}-${task.assignee?.id ?? "none"}`}
                          action={updateTaskAssignee}
                          className="inline-flex items-center gap-2"
                        >
                          <input type="hidden" name="taskId" value={task.id} />
                          <span>Виконавець:</span>
                          <select
                            name="assigneeId"
                            defaultValue={task.assignee?.id ?? ""}
                            onChange={(e) => e.currentTarget.form?.requestSubmit()}
                            aria-label={`Виконавець завдання ${task.title}`}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-blue-500"
                          >
                            <option value="">Не призначено</option>
                            {users.map((user) => (
                              <option key={user.id} value={user.id}>
                                {user.name}
                              </option>
                            ))}
                          </select>
                        </form>
                      ) : (
                        <span>
                          {task.assignee
                            ? `Виконавець: ${task.assignee.name}`
                            : "Не призначено"}
                        </span>
                      )}

                      {task.commentsCount > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <MessageSquare size={12} />
                          {task.commentsCount}
                        </span>
                      )}

                    </div>

                  </div>


                  {/* Термін виконання */}

                  <div className="flex items-center gap-2 text-sm text-slate-500">

                    <CalendarDays
                      size={15}
                      className={
                        isOverdue
                          ? "text-red-500"
                          : "text-slate-400"
                      }
                    />

                    <span
                      className={
                        isOverdue
                          ? "font-semibold text-red-600"
                          : ""
                      }
                    >

                      {task.deadline
                        ? new Date(
                            `${task.deadline}T12:00:00`
                          ).toLocaleDateString("uk-UA")
                        : "Без терміну"}

                      {isOverdue && " · прострочено"}

                    </span>

                  </div>


                  {/* Зміна статусу */}

                  {canChangeTaskStatus(currentUser, task.assignee?.id ?? null) ? (
                  <form key={task.status} action={updateTaskStatus}>

                    <input
                      type="hidden"
                      name="taskId"
                      value={task.id}
                    />

                    <select
                      name="status"
                      defaultValue={task.status}
                      onChange={(e) =>
                        e.currentTarget.form?.requestSubmit()
                      }
                      aria-label={`Статус завдання ${task.title}`}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 outline-none focus:border-blue-500"
                    >

                      {statuses.map((s) => (
                        <option
                          key={s.value}
                          value={s.value}
                        >
                          {s.label}
                        </option>
                      ))}

                    </select>

                  </form>


                  ) : <span className="text-xs text-slate-500">Лише перегляд</span>}

                  {/* Видалення завдання */}

                  {canManage && <form
                    action={deleteTask}
                    onSubmit={(e) => {
                      if (
                        !window.confirm(
                          `Видалити завдання «${task.title}»?`
                        )
                      ) {
                        e.preventDefault();
                      }
                    }}
                  >

                    <input
                      type="hidden"
                      name="taskId"
                      value={task.id}
                    />

                    <button
                      type="submit"
                      title="Видалити завдання"
                      aria-label={`Видалити ${task.title}`}
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={17} />
                    </button>

                  </form>}

                </article>

              );

            })}

          </div>

        )}

      </section>

    </div>
  );
}
