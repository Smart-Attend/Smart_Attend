import Sidebar from "../../components/admin/Sidebar";
import TopBar from "./TopNavbar";
import StatCard from "../../components/admin/StatCard";

import {
  Users,
  GraduationCap,
  BookOpen,
  CheckCircle,
} from "lucide-react";

export default function Dashboard() {
  return (
    <div className="flex bg-slate-100">

      <Sidebar />

      <div className="flex-1 p-8">

        <TopBar />

        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-6 mt-8">

          <StatCard
            title="Teachers"
            value="24"
            color="bg-blue-100"
            icon={<Users className="text-blue-600" />}
          />

          <StatCard
            title="Students"
            value="1256"
            color="bg-green-100"
            icon={<GraduationCap className="text-green-600" />}
          />

          <StatCard
            title="Subjects"
            value="48"
            color="bg-yellow-100"
            icon={<BookOpen className="text-yellow-600" />}
          />

          <StatCard
            title="Attendance Today"
            value="91%"
            color="bg-purple-100"
            icon={<CheckCircle className="text-purple-600" />}
          />

        </div>

      </div>

    </div>
  );
}