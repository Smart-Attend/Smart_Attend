import { LogOut, Calendar, ShieldCheck, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function TopNavbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    const confirmLogout = window.confirm("Are you sure you want to log out from the Admin Portal?");
    if (!confirmLogout) return;

    localStorage.removeItem("adminLoggedIn");
    navigate("/admin/login");
  };

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <header className="bg-white rounded-3xl shadow-sm border border-slate-200/90 p-5 md:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      {/* Title & Greeting */}
      <div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse"></span>
          <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
            Smart Attend System Control
          </span>
        </div>
        <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight mt-0.5">
          Admin Dashboard
        </h1>
      </div>

      {/* Right Details & Logout Action */}
      <div className="flex items-center gap-3 self-end sm:self-auto">
        {/* Date Indicator */}
        <div className="hidden sm:flex items-center gap-2 bg-slate-50 text-slate-700 border border-slate-200 px-4 py-2 rounded-2xl text-xs font-bold">
          <Calendar size={14} className="text-blue-600" />
          <span>{today}</span>
        </div>

        {/* Status Badge */}
        <div className="flex items-center gap-1.5 bg-blue-50 text-blue-800 border border-blue-200/80 px-3.5 py-2 rounded-2xl text-xs font-black">
          <ShieldCheck size={14} className="text-blue-600" />
          <span>Super Admin</span>
        </div>

        {/* Top Logout Button */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 px-4 py-2 rounded-2xl text-xs font-bold transition duration-150 shadow-xs cursor-pointer"
          title="Logout from Admin Portal"
        >
          <LogOut size={14} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}