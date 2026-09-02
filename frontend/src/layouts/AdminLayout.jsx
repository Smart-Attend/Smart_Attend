import Sidebar from "../components/admin/Sidebar";
import TopBar from "../components/admin/TopNavbar";
import { Outlet } from "react-router-dom";

export default function AdminLayout() {
  return (
    <div className="flex min-h-screen bg-slate-100/80 text-slate-800 antialiased font-sans">
      {/* Fixed/Sticky Sidebar */}
      <div className="sticky top-0 h-screen flex-shrink-0 z-40">
        <Sidebar />
      </div>

      {/* Main Content Viewport */}
      <main className="flex-1 p-6 md:p-8 space-y-6 overflow-y-auto max-w-[1600px] mx-auto w-full">
        <TopBar />

        <div className="animate-in fade-in duration-200">
          <Outlet />
        </div>
      </main>
    </div>
  );
}