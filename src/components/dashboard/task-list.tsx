
type Task = {
  id: string;
  title: string;
  project: string;
  status: string;
  priority: string;
  deadline: string;
};

export default function TaskList({
  tasks,
}: {
  tasks: Task[];
}) {
  if (tasks.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
        Завдань поки немає.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      {tasks.map((task) => (
        <div
          key={task.id}
          className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 last:border-0 sm:flex-row sm:items-center"
        >
          <div>
            <h4 className="text-sm font-semibold text-slate-800">
              {task.title}
            </h4>

            <p className="mt-1 text-xs text-slate-500">
              {task.project}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs text-blue-600">
              {task.status}
            </span>

            <span className="text-xs text-slate-500">
              {task.priority}
            </span>

            <span className="text-xs text-slate-500">
              {task.deadline}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
