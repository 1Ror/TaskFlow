import {
  FolderKanban,
  CheckSquare,
  CheckCircle,
  Clock,
} from "lucide-react";

const icons = {
  blue: FolderKanban,
  purple: CheckSquare,
  green: CheckCircle,
  orange: Clock,
};

const colors = {
  blue: "bg-blue-50 text-blue-600",
  purple: "bg-purple-50 text-purple-600",
  green: "bg-green-50 text-green-600",
  orange: "bg-orange-50 text-orange-600",
};

type StatCardProps = {
  title: string;
  value: number;
  description: string;
  color: keyof typeof icons;
};

export default function StatCard({
  title,
  value,
  description,
  color,
}: StatCardProps) {
  const Icon = icons[color];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{title}</p>

        <div className={`rounded-lg p-2 ${colors[color]}`}>
          <Icon size={20} />
        </div>
      </div>

      <h3 className="mt-4 text-3xl font-bold text-slate-900">
        {value}
      </h3>

      <p className="mt-1 text-xs text-slate-500">
        {description}
      </p>

    </div>
  );
}