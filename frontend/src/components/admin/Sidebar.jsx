import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  Building2,
  ClipboardList,
  School,
  LogOut,
  CalendarDays,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const menus = [
  {
    title: "Dashboard",
    icon: LayoutDashboard,
    path: "/admin/dashboard",
  },
  {
    title: "Teachers",
    icon: Users,
    path: "/admin/teachers",
  },
  {
    title: "Students",
    icon: GraduationCap,
    path: "/admin/students",
  },
  {
    title: "Subjects",
    icon: BookOpen,
    path: "/admin/subjects",
  },
  {
    title: "Sections",
    icon: School,
    path: "/admin/sections",
  },
  {
    title: "Classrooms",
    icon: Building2,
    path: "/admin/classrooms",
  },
  {
    title: "Assignments",
    icon: ClipboardList,
    path: "/admin/assignments",
  },
  {
  title: "Timetable",
  icon: CalendarDays,
  path: "/admin/timetable",
},
];

export default function Sidebar() {
  return (
    <aside className="w-72 bg-slate-900 text-white flex flex-col">

      <div className="px-8 py-8 border-b border-slate-700">

        <h1 className="text-3xl font-bold">
          🎓 Smart Attend
        </h1>

        <p className="text-gray-400 mt-2">
          Admin Portal
        </p>

      </div>

      <nav className="flex-1 px-5 py-8 space-y-2">

        {menus.map((item) => (
          <NavLink
            key={item.title}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-4 px-5 py-4 rounded-xl transition
              ${
                isActive
                  ? "bg-blue-600"
                  : "hover:bg-slate-800"
              }`
            }
          >
            <item.icon size={20} />

            {item.title}
          </NavLink>
        ))}

      </nav>

      <button
        className="
        mx-5
        mb-8
        flex
        items-center
        gap-3
        rounded-xl
        border
        border-red-500
        px-5
        py-4
        text-red-400
        hover:bg-red-500
        hover:text-white
        transition
        "
      >
        <LogOut />

        Logout
      </button>

    </aside>
  );
}