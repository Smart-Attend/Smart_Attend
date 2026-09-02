import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Calendar,
  Clock,
  MapPin,
  BookOpen,
  Users,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Printer,
  Search,
  Filter,
  Layers,
  FileText,
  Clock3,
} from "lucide-react";

import {
  getAttendanceReport,
  getSession,
  getSessionsByDate,
} from "../../services/attendanceService";

export default function AttendanceReport() {
  const { sessionId } = useParams();
  const navigate = useNavigate();

  const [teacher, setTeacher] = useState(null);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [dateSessions, setDateSessions] = useState([]);
  const [selectedSessionId, setSelectedSessionId] = useState(sessionId || "");

  const [currentSession, setCurrentSession] = useState(null);
  const [reportData, setReportData] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [loading, setLoading] = useState(true);

  const generatedTimestamp = new Date().toLocaleString("en-US", {
    dateStyle: "full",
    timeStyle: "medium",
  });

  useEffect(() => {
    const loggedTeacher = JSON.parse(localStorage.getItem("teacher"));
    if (!loggedTeacher) {
      navigate("/teacher/login");
      return;
    }
    setTeacher(loggedTeacher);

    if (sessionId) {
      loadSpecificSession(sessionId, loggedTeacher.teacherId);
    } else {
      loadSessionsForDate(selectedDate, loggedTeacher.teacherId);
    }
  }, [sessionId]);

  const loadSpecificSession = async (sId, teacherId) => {
    setLoading(true);
    try {
      const sessionData = await getSession(sId, teacherId);
      setCurrentSession(sessionData);
      setSelectedSessionId(sId);
      if (sessionData.date) {
        setSelectedDate(String(sessionData.date));
      }

      const report = await getAttendanceReport(sId);
      setReportData(Array.isArray(report) ? report : []);

      if (sessionData.date) {
        const sessions = await getSessionsByDate(teacherId, String(sessionData.date));
        setDateSessions(Array.isArray(sessions) ? sessions : []);
      }
    } catch (err) {
      console.error("Error loading session report:", err);
    } finally {
      setLoading(false);
    }
  };

  const loadSessionsForDate = async (dateStr, teacherId) => {
    setLoading(true);
    try {
      const sessions = await getSessionsByDate(teacherId, dateStr);
      const list = Array.isArray(sessions) ? sessions : [];
      setDateSessions(list);

      if (list.length > 0) {
        const targetId = list[0].id;
        setSelectedSessionId(targetId);
        setCurrentSession(list[0]);
        const report = await getAttendanceReport(targetId);
        setReportData(Array.isArray(report) ? report : []);
      } else {
        setSelectedSessionId("");
        setCurrentSession(null);
        setReportData([]);
      }
    } catch (err) {
      console.error("Error loading sessions for date:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDateChange = (newDate) => {
    setSelectedDate(newDate);
    if (teacher) {
      loadSessionsForDate(newDate, teacher.teacherId);
    }
  };

  const handleSelectSession = async (s) => {
    setSelectedSessionId(s.id);
    setCurrentSession(s);
    setLoading(true);
    try {
      const report = await getAttendanceReport(s.id);
      setReportData(Array.isArray(report) ? report : []);
    } catch (err) {
      console.error("Error loading session report:", err);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const formatTime = (timeStr) => {
    if (!timeStr) return "-";
    try {
      const date = new Date(timeStr);
      if (!isNaN(date.getTime())) {
        return date.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        });
      }
    } catch (e) {}
    return timeStr;
  };

  // Metrics
  const totalStudents = reportData.length;
  const presentStudents = reportData.filter((r) => r.status === "Present").length;
  const absentStudents = totalStudents - presentStudents;
  const attendancePercentage =
    totalStudents > 0 ? Math.round((presentStudents / totalStudents) * 100) : 0;

  // Filter & Search
  const filteredReport = reportData.filter((student) => {
    const matchesSearch =
      student.usn?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.name?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      filterStatus === "ALL" || student.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-6 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Navigation & Controls */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm print:hidden">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/teacher/dashboard")}
              className="flex items-center gap-2 text-slate-600 hover:text-blue-600 font-semibold text-sm transition"
            >
              <ArrowLeft size={18} />
              Dashboard
            </button>
            <span className="text-slate-300">|</span>
            <h1 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <FileText size={20} className="text-blue-600" />
              Attendance Reports
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Date Selector */}
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
              <Calendar size={15} className="text-blue-600" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => handleDateChange(e.target.value)}
                className="bg-transparent text-sm font-bold text-slate-800 outline-none cursor-pointer"
              />
            </div>

            <button
              onClick={handlePrint}
              disabled={!currentSession}
              className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-900 disabled:opacity-50 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm transition"
            >
              <Printer size={15} />
              Print Report
            </button>
          </div>
        </div>

        {/* Sessions Bar for Selected Date */}
        {dateSessions.length > 0 && (
          <div className="flex overflow-x-auto gap-2 pb-1 scrollbar-none print:hidden">
            {dateSessions.map((s) => {
              const isSelected = s.id === selectedSessionId;
              return (
                <button
                  key={s.id}
                  onClick={() => handleSelectSession(s)}
                  className={`px-4 py-3 rounded-2xl border font-bold text-xs transition flex items-center gap-3 whitespace-nowrap ${
                    isSelected
                      ? "bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/20"
                      : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <div className="text-left">
                    <div className="flex items-center gap-1.5 font-black text-sm">
                      <span>{s.subjectCode}</span>
                      {s.combined && (
                        <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${isSelected ? "bg-white/20 text-white" : "bg-purple-100 text-purple-900"}`}>
                          Combined
                        </span>
                      )}
                    </div>
                    <div className={`text-[11px] mt-0.5 ${isSelected ? "text-blue-100" : "text-slate-400"}`}>
                      Sec {s.sectionIds?.join(", ")} • Room {s.classroomId}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Session Meta & Metrics */}
        {loading ? (
          <div className="text-center py-16 text-slate-400">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent mb-3"></div>
            <p className="font-semibold text-slate-600">Loading attendance report...</p>
          </div>
        ) : !currentSession ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm">
            <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-800">No Sessions Found</h3>
            <p className="text-sm text-slate-500 mt-1">
              No conducted attendance sessions found for date <strong>{selectedDate}</strong>.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Session Info Header Card */}
            <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-blue-700 bg-blue-50 border border-blue-100 px-3 py-1 rounded-lg">
                      {currentSession.subjectCode}
                    </span>
                    {currentSession.combined && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-lg border border-purple-200">
                        <Layers size={12} />
                        Combined Sections ({currentSession.sectionIds?.join(", ")})
                      </span>
                    )}
                  </div>
                  <h2 className="text-2xl font-black text-slate-900 mt-2">
                    Official Attendance Record
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Report Generated on: <strong>{generatedTimestamp}</strong>
                  </p>
                </div>

                <div className="text-right text-xs text-slate-500 space-y-1">
                  <div>
                    Teacher: <strong className="text-slate-800">{currentSession.teacherId}</strong>
                  </div>
                  <div>
                    Status:{" "}
                    <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      {currentSession.status || "COMPLETED"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Date & Time Attributes Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                {/* Session Date */}
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                  <span className="text-slate-400 font-semibold flex items-center gap-1">
                    <Calendar size={13} className="text-blue-600" />
                    Session Date
                  </span>
                  <strong className="text-slate-900 text-sm block mt-1">
                    {currentSession.date ? String(currentSession.date) : "Today"}
                  </strong>
                </div>

                {/* Scheduled Time */}
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                  <span className="text-slate-400 font-semibold flex items-center gap-1">
                    <Clock size={13} className="text-indigo-600" />
                    Scheduled Time
                  </span>
                  <strong className="text-slate-900 text-sm block mt-1">
                    {currentSession.scheduledStartTime} - {currentSession.scheduledEndTime}
                  </strong>
                </div>

                {/* Actual Time Conducted */}
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                  <span className="text-slate-400 font-semibold flex items-center gap-1">
                    <Clock3 size={13} className="text-emerald-600" />
                    Conducted Time
                  </span>
                  <strong className="text-slate-900 text-xs block mt-1">
                    {formatTime(currentSession.startTime)} {currentSession.endTime ? `→ ${formatTime(currentSession.endTime)}` : ""}
                  </strong>
                </div>

                {/* Section & Room */}
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                  <span className="text-slate-400 font-semibold flex items-center gap-1">
                    <MapPin size={13} className="text-rose-600" />
                    Section & Room
                  </span>
                  <strong className="text-slate-900 text-sm block mt-1">
                    Sec {currentSession.sectionIds?.join(", ")} • Rm {currentSession.classroomId}
                  </strong>
                </div>
              </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm text-center">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Total Enrolled
                </div>
                <div className="text-3xl font-black text-slate-900 mt-2">
                  {totalStudents}
                </div>
              </div>

              <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-200 shadow-sm text-center">
                <div className="text-xs font-bold text-emerald-700 uppercase tracking-wider flex items-center justify-center gap-1">
                  <CheckCircle2 size={14} />
                  Present
                </div>
                <div className="text-3xl font-black text-emerald-700 mt-2">
                  {presentStudents}
                </div>
              </div>

              <div className="bg-rose-50 p-6 rounded-3xl border border-rose-200 shadow-sm text-center">
                <div className="text-xs font-bold text-rose-700 uppercase tracking-wider flex items-center justify-center gap-1">
                  <XCircle size={14} />
                  Absent
                </div>
                <div className="text-3xl font-black text-rose-700 mt-2">
                  {absentStudents}
                </div>
              </div>

              <div className="bg-blue-50 p-6 rounded-3xl border border-blue-200 shadow-sm text-center">
                <div className="text-xs font-bold text-blue-700 uppercase tracking-wider">
                  Attendance %
                </div>
                <div className="text-3xl font-black text-blue-700 mt-2">
                  {attendancePercentage}%
                </div>
              </div>
            </div>

            {/* Table & Filters */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
              {/* Table Controls (Hidden on Print) */}
              <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
                <div className="relative w-full sm:w-72">
                  <Search className="absolute left-3.5 top-3 text-slate-400" size={16} />
                  <input
                    type="text"
                    placeholder="Search by USN or name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-10 pr-4 text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div className="flex items-center gap-2 text-xs font-bold">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Filter size={13} /> Filter:
                  </span>
                  <button
                    onClick={() => setFilterStatus("ALL")}
                    className={`px-3 py-1.5 rounded-lg transition ${
                      filterStatus === "ALL"
                        ? "bg-slate-800 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    All ({totalStudents})
                  </button>
                  <button
                    onClick={() => setFilterStatus("Present")}
                    className={`px-3 py-1.5 rounded-lg transition ${
                      filterStatus === "Present"
                        ? "bg-emerald-600 text-white"
                        : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                    }`}
                  >
                    Present ({presentStudents})
                  </button>
                  <button
                    onClick={() => setFilterStatus("Absent")}
                    className={`px-3 py-1.5 rounded-lg transition ${
                      filterStatus === "Absent"
                        ? "bg-rose-600 text-white"
                        : "bg-rose-50 text-rose-700 hover:bg-rose-100"
                    }`}
                  >
                    Absent ({absentStudents})
                  </button>
                </div>
              </div>

              {/* Student Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                      <th className="px-6 py-4">#</th>
                      <th className="px-6 py-4">USN</th>
                      <th className="px-6 py-4">Student Name</th>
                      <th className="px-6 py-4 text-center">Status</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredReport.map((student, idx) => {
                      const isPresent = student.status === "Present";
                      return (
                        <tr
                          key={student.usn}
                          className="hover:bg-slate-50/60 transition"
                        >
                          <td className="px-6 py-4 text-slate-400 font-medium text-xs">
                            {idx + 1}
                          </td>
                          <td className="px-6 py-4 font-bold text-slate-900">
                            {student.usn}
                          </td>
                          <td className="px-6 py-4 font-medium text-slate-700">
                            {student.name}
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span
                              className={`inline-flex items-center gap-1 px-3 py-1 rounded-xl text-xs font-bold border ${
                                isPresent
                                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                                  : "bg-rose-50 text-rose-800 border-rose-200"
                              }`}
                            >
                              {isPresent ? (
                                <CheckCircle2 size={13} className="text-emerald-600" />
                              ) : (
                                <XCircle size={13} className="text-rose-600" />
                              )}
                              {student.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}

                    {filteredReport.length === 0 && (
                      <tr>
                        <td colSpan="4" className="text-center py-12 text-slate-400 font-medium text-sm">
                          No student records match the search/filter criteria.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}