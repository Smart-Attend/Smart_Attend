import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Users,
  GraduationCap,
  BookOpen,
  Building2,
  ClipboardList,
  School,
  CalendarDays,
  Camera,
  ArrowRight,
  ShieldCheck,
  Plus,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Sparkles,
  Zap,
} from "lucide-react";

import { getAllTeachers } from "../../services/teacherService";
import { getAllStudents } from "../../services/studentService";
import { getAllSubjects } from "../../services/subjectService";
import { getAllSections } from "../../services/sectionService";
import { getAllClassrooms } from "../../services/classroomService";
import { getAllAssignments } from "../../services/assignmentService";
import { getAllTimetables } from "../../services/timetableService";

export default function Dashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    teachersCount: 0,
    studentsCount: 0,
    registeredStudentsCount: 0,
    subjectsCount: 0,
    sectionsCount: 0,
    classroomsCount: 0,
    assignmentsCount: 0,
    timetablesCount: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [
        teachers,
        students,
        subjects,
        sections,
        classrooms,
        assignments,
        timetables,
      ] = await Promise.all([
        getAllTeachers().catch(() => []),
        getAllStudents().catch(() => []),
        getAllSubjects().catch(() => []),
        getAllSections().catch(() => []),
        getAllClassrooms().catch(() => []),
        getAllAssignments().catch(() => []),
        getAllTimetables().catch(() => []),
      ]);

      const tList = Array.isArray(teachers) ? teachers : [];
      const sList = Array.isArray(students) ? students : [];
      const subList = Array.isArray(subjects) ? subjects : [];
      const secList = Array.isArray(sections) ? sections : [];
      const cList = Array.isArray(classrooms) ? classrooms : [];
      const aList = Array.isArray(assignments) ? assignments : [];
      const ttList = Array.isArray(timetables) ? timetables : [];

      const registeredCount = sList.filter((s) => s.registered).length;

      setStats({
        teachersCount: tList.length,
        studentsCount: sList.length,
        registeredStudentsCount: registeredCount,
        subjectsCount: subList.length,
        sectionsCount: secList.length,
        classroomsCount: cList.length,
        assignmentsCount: aList.length,
        timetablesCount: ttList.length,
      });
    } catch (err) {
      console.error("Dashboard data load error:", err);
    } finally {
      setLoading(false);
    }
  };

  const registrationRate =
    stats.studentsCount > 0
      ? Math.round((stats.registeredStudentsCount / stats.studentsCount) * 100)
      : 0;

  const adminModules = [
    {
      title: "Teachers",
      description: "Manage faculty members, departments, and credentials",
      icon: Users,
      count: stats.teachersCount,
      countLabel: "Faculty Members",
      path: "/admin/teachers",
      gradient: "from-blue-600 to-indigo-600",
      bgLight: "bg-blue-50 text-blue-700 border-blue-200/60",
      btnColor: "bg-blue-600 hover:bg-blue-700",
    },
    {
      title: "Students",
      description: "Student directory & multi-angle camera face registration",
      icon: GraduationCap,
      count: stats.studentsCount,
      countLabel: `${stats.registeredStudentsCount} Face Enrolled`,
      path: "/admin/students",
      gradient: "from-emerald-600 to-teal-600",
      bgLight: "bg-emerald-50 text-emerald-700 border-emerald-200/60",
      btnColor: "bg-emerald-600 hover:bg-emerald-700",
    },
    {
      title: "Subjects",
      description: "Course catalog, subject codes, and multi-department mapping",
      icon: BookOpen,
      count: stats.subjectsCount,
      countLabel: "Active Subjects",
      path: "/admin/subjects",
      gradient: "from-purple-600 to-pink-600",
      bgLight: "bg-purple-50 text-purple-700 border-purple-200/60",
      btnColor: "bg-purple-600 hover:bg-purple-700",
    },
    {
      title: "Sections",
      description: "Class sections, semester batches, and subject links",
      icon: School,
      count: stats.sectionsCount,
      countLabel: "Class Sections",
      path: "/admin/sections",
      gradient: "from-amber-500 to-orange-600",
      bgLight: "bg-amber-50 text-amber-700 border-amber-200/60",
      btnColor: "bg-amber-600 hover:bg-amber-700",
    },
    {
      title: "Classrooms",
      description: "Smart rooms, seating capacities, and camera ID assignments",
      icon: Building2,
      count: stats.classroomsCount,
      countLabel: "Smart Rooms",
      path: "/admin/classrooms",
      gradient: "from-rose-600 to-red-600",
      bgLight: "bg-rose-50 text-rose-700 border-rose-200/60",
      btnColor: "bg-rose-600 hover:bg-rose-700",
    },
    {
      title: "Assignments",
      description: "Map faculty teachers to subjects and assigned sections",
      icon: ClipboardList,
      count: stats.assignmentsCount,
      countLabel: "Teacher Allocations",
      path: "/admin/assignments",
      gradient: "from-cyan-600 to-blue-600",
      bgLight: "bg-cyan-50 text-cyan-700 border-cyan-200/60",
      btnColor: "bg-cyan-600 hover:bg-cyan-700",
    },
    {
      title: "Timetable",
      description: "Weekly schedules, lecture timings, and room schedules",
      icon: CalendarDays,
      count: stats.timetablesCount,
      countLabel: "Scheduled Slots",
      path: "/admin/timetable",
      gradient: "from-indigo-600 to-violet-700",
      bgLight: "bg-indigo-50 text-indigo-700 border-indigo-200/60",
      btnColor: "bg-indigo-600 hover:bg-indigo-700",
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-200 text-left">
      {/* Welcome Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 text-white p-8 sm:p-10 shadow-xl border border-slate-800">
        <div className="absolute -right-10 -bottom-10 w-80 h-80 rounded-full bg-blue-500/15 blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-1 rounded-full text-xs font-bold text-cyan-300 border border-white/10">
              <Sparkles size={14} className="text-amber-400" />
              <span>Smart Attend AI Institutional Control</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              Institutional Control Center
            </h2>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed font-medium">
              Manage faculty allocations, student datasets with multi-angle face embeddings, smart classrooms, and timetable schedules.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => navigate("/admin/students")}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold text-xs px-5 py-3 rounded-2xl shadow-lg shadow-blue-600/30 transition duration-200 cursor-pointer"
            >
              <Camera size={16} />
              Register Student Faces
            </button>
            <button
              onClick={() => fetchDashboardData()}
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white font-bold text-xs px-4 py-3 rounded-2xl border border-white/15 transition cursor-pointer"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Face Registration Readiness Banner */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/90 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-center text-emerald-600 flex-shrink-0 shadow-xs">
            <Camera className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-black text-slate-900 text-lg sm:text-xl tracking-tight">
                Facial AI Dataset Readiness
              </h3>
              <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full text-xs font-bold">
                {registrationRate}% Ready
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              <strong>{stats.registeredStudentsCount}</strong> of{" "}
              <strong>{stats.studentsCount}</strong> students have 5-angle face embeddings registered for 99%+ accuracy.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6 w-full md:w-auto">
          <div className="flex-1 md:w-64">
            <div className="flex justify-between text-xs font-bold text-slate-600 mb-1.5">
              <span>Enrollment Progress</span>
              <span className="text-emerald-600">{registrationRate}%</span>
            </div>
            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200/60">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full transition-all duration-500"
                style={{ width: `${registrationRate}%` }}
              ></div>
            </div>
          </div>

          <button
            onClick={() => navigate("/admin/students")}
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-800 transition whitespace-nowrap"
          >
            Manage Students <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* Modules Grid */}
      <div className="space-y-4">
        <div>
          <h3 className="text-xl font-black text-slate-900 tracking-tight">
            Management Modules
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 font-medium">
            Direct access to institutional data management and scheduling
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {adminModules.map((module) => (
            <div
              key={module.title}
              className="bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-xl transition-all duration-200 hover:-translate-y-1 p-6 flex flex-col justify-between group"
            >
              <div>
                {/* Header with Icon and Live Count Badge */}
                <div className="flex items-start justify-between mb-4">
                  <div
                    className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${module.gradient} text-white flex items-center justify-center shadow-md shadow-slate-900/10 group-hover:scale-105 transition`}
                  >
                    <module.icon className="w-6 h-6" />
                  </div>

                  <span
                    className={`text-xs font-black px-3 py-1 rounded-full border ${module.bgLight}`}
                  >
                    {loading ? "..." : module.count}
                  </span>
                </div>

                {/* Title & Description */}
                <h4 className="text-lg font-black text-slate-900 group-hover:text-blue-600 transition">
                  {module.title}
                </h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed line-clamp-2 font-medium">
                  {module.description}
                </p>
              </div>

              {/* Action Button & Info */}
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400">
                  {module.countLabel}
                </span>

                <Link
                  to={module.path}
                  className={`inline-flex items-center gap-1.5 ${module.btnColor} text-white text-xs font-bold px-3.5 py-2 rounded-xl transition duration-150 shadow-sm`}
                >
                  <span>Manage</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}