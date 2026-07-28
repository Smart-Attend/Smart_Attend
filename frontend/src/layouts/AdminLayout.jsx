import Sidebar from "../components/admin/Sidebar";
import TopBar from "../components/admin/TopNavbar";
import { Outlet } from "react-router-dom";

export default function AdminLayout() {
  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <main className="flex-1 p-8">
        <TopBar />

        <div className="mt-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}