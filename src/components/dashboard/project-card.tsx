type ProjectCardProps = {
  name: string;
  description: string;
  progress: number;
  tasks: number;
  color: string;
};

export default function ProjectCard({
  name,
  description,
  progress,
  tasks,
  color,
}: ProjectCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-slate-800">
            {name}
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            {description}
          </p>
        </div>

        <div className="h-3 w-3 rounded-full bg-blue-500" />
      </div>

      <div className="mt-6 flex justify-between text-sm">
        <span className="text-slate-500">
          Прогрес виконання
        </span>

        <span className="font-semibold text-slate-800">
          {progress}%
        </span>
      </div>

      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="mt-4 text-xs text-slate-500">
        {tasks} завдань у проєкті
      </div>

    </div>
  );
}