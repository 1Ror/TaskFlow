"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Users,
  Settings,
  BriefcaseBusiness,
} from "lucide-react";

const menuItems = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Проєкти",
    href: "/projects",
    icon: FolderKanban,
  },
  {
    name: "Завдання",
    href: "/tasks",
    icon: CheckSquare,
  },
  {
    name: "Команда",
    href: "/team",
    icon: Users,
  },
  {
    name: "Профіль",
    href: "/profile",
    icon: Settings,
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-slate-200 bg-white px-5 py-6">

      <div className="mb-10 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
          <BriefcaseBusiness size={22} />
        </div>

        <div>
          <h1 className="text-xl font-bold text-slate-900">
            TaskFlow
          </h1>
          <p className="text-xs text-slate-500">
            Project Management
          </p>
        </div>
      </div>
      <nav className="flex flex-col gap-2">
        {menuItems.map((item) => {
          const Icon = item.icon;

          const isActive = pathname === item.href ||
            pathname.startsWith(item.href + "/");

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                isActive
                  ? "bg-blue-50 text-blue-600"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon size={19} />
              {item.name}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}