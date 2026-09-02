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
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";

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
  const navigate = useNavigate();

  const handleLogout = () => {
    const confirmLogout = window.confirm("Are you sure you want to log out from the Admin Portal?");
    if (!confirmLogout) return;

    localStorage.removeItem("adminLoggedIn");
    navigate("/admin/login");
  };

  return (
    <aside className="w-72 bg-slate-950 text-white flex flex-col border-r border-slate-800/80 shadow-2xl min-h-screen">
      {/* Brand Header */}
      <div className="px-6 py-6 border-b border-slate-800/80">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-500 flex items-center justify-center text-2xl shadow-lg shadow-blue-500/25 border border-white/10">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-white flex items-center gap-1.5">
              Smart Attend
            </h1>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-400 bg-blue-500/10 px-2.5 py-0.5 rounded-full mt-0.5 border border-blue-500/20">
              <ShieldCheck size={12} className="text-blue-400" /> Admin Control
            </span>
          </div>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        <div className="px-3 pb-2.5 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
          Main Navigation
        </div>

        {menus.map((item) => (
          <NavLink
            key={item.title}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center justify-between px-4 py-3 rounded-2xl font-bold text-sm transition-all duration-150 group ${
                isActive
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/30 font-bold translate-x-1"
                  : "text-slate-300 hover:text-white hover:bg-slate-900/90"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className="flex items-center gap-3.5">
                  <item.icon
                    size={19}
                    className={`transition duration-150 ${
                      isActive
                        ? "text-white"
                        : "text-slate-400 group-hover:text-blue-400"
                    }`}
                  />
                  <span>{item.title}</span>
                </div>
                {isActive && (
                  <span className="w-2 h-2 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(103,232,249,0.8)] animate-pulse"></span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Logout Button Section */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/60">
        <button
          onClick={handleLogout}
          type="button"
          className="w-full flex items-center justify-center gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-bold text-rose-400 hover:bg-rose-600 hover:text-white hover:border-rose-600 transition-all duration-150 shadow-sm cursor-pointer"
        >
          <LogOut size={17} />
          <span>Logout Admin</span>
        </button>
      </div>
    </aside>
  );
}