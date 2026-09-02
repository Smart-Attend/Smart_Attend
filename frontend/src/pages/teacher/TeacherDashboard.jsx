import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Calendar,
  Clock,
  MapPin,
  BookOpen,
  Users,
  Play,
  LogOut,
  AlertCircle,
  Radio,
  Sparkles,
  RefreshCw,
  Layers,
  CheckCircle2,
  XCircle,
  FileText,
  AlertTriangle,
  ChevronDown,
} from "lucide-react";

import { getTodayTimetable } from "../../services/timetableService";
import {
  startSession,
  combineSections,
  getOccupiedRooms,
  getActiveTeacherSession,
  getPendingSessions,
  getCompletedTimetableIds,
  completeSessionManually,
  cancelSession,
} from "../../services/attendanceService";
import { getAllSubjects } from "../../services/subjectService";
import { getAllClassrooms } from "../../services/classroomService";
import CombineSectionsModal from "../../components/teacher/CombineSectionsModal";

export default function TeacherDashboard() {
  const [classes, setClasses] = useState([]);
  const [pendingSessions, setPendingSessions] = useState([]);
  const [completedTimetableIds, setCompletedTimetableIds] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [teacher, setTeacher] = useState(null);
  const [occupiedRooms, setOccupiedRooms] = useState([]);
  const [subjectsMap, setSubjectsMap] = useState({});
  const [activeSession, setActiveSession] = useState(null);

  // Selected room per timetable card before starting session
  const [selectedRooms, setSelectedRooms] = useState({});

  const [isCombineModalOpen, setIsCombineModalOpen] = useState(false);
  const [startingId, setStartingId] = useState(null);
  const [processingPendingId, setProcessingPendingId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const today = new Date();
  const todayDayName = today.toLocaleDateString("en-US", { weekday: "long" });
  const todayDateFormatted = today.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  useEffect(() => {
    const loggedTeacher = JSON.parse(localStorage.getItem("teacher"));

    if (!loggedTeacher) {
      navigate("/teacher/login");
      return;
    }

    setTeacher(loggedTeacher);
    initializeDashboard(loggedTeacher.teacherId);

    const interval = setInterval(() => {
      refreshOccupancyAndPending(loggedTeacher.teacherId);
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  const initializeDashboard = async (teacherId) => {
    setLoading(true);
    try {
      const [todayClasses, pending, completedIds, occupied, subjects, liveSession, rooms] =
        await Promise.all([
          getTodayTimetable(teacherId),
          getPendingSessions(teacherId),
          getCompletedTimetableIds(teacherId),
          getOccupiedRooms(),
          getAllSubjects(),
          getActiveTeacherSession(teacherId),
          getAllClassrooms(),
        ]);

      const classList = Array.isArray(todayClasses) ? todayClasses : [];
      setClasses(classList);
      setPendingSessions(Array.isArray(pending) ? pending : []);
      setCompletedTimetableIds(Array.isArray(completedIds) ? completedIds : Array.from(completedIds || []));
      setOccupiedRooms(Array.isArray(occupied) ? occupied : []);
      setActiveSession(liveSession || null);
      setClassrooms(Array.isArray(rooms) ? rooms : []);

      // Initialize selected room per card to default timetable classroom
      const initialRooms = {};
      classList.forEach((item) => {
        initialRooms[item.id] = item.classroomId;
      });
      setSelectedRooms(initialRooms);

      const sMap = {};
      if (Array.isArray(subjects)) {
        subjects.forEach((s) => {
          sMap[s.subjectCode] = s.subjectName;
        });
      }
      setSubjectsMap(sMap);
    } catch (err) {
      console.error("Dashboard initialization error:", err);
    } finally {
      setLoading(false);
    }
  };

  const refreshOccupancyAndPending = async (teacherId) => {
    try {
      const [occupied, liveSession, pending, completedIds] = await Promise.all([
        getOccupiedRooms(),
        getActiveTeacherSession(teacherId),
        getPendingSessions(teacherId),
        getCompletedTimetableIds(teacherId),
      ]);
      setOccupiedRooms(Array.isArray(occupied) ? occupied : []);
      setActiveSession(liveSession || null);
      setPendingSessions(Array.isArray(pending) ? pending : []);
      setCompletedTimetableIds(Array.isArray(completedIds) ? completedIds : Array.from(completedIds || []));
    } catch (err) {
      console.error("Error refreshing dashboard state:", err);
    }
  };

  const showToast = (msg, isSuccess = true) => {
    if (isSuccess) {
      setSuccessMessage(msg);
      setTimeout(() => setSuccessMessage(""), 4000);
    } else {
      setErrorMessage(msg);
      setTimeout(() => setErrorMessage(""), 5000);
    }
  };

  const handleRoomChangeForCard = (timetableId, roomId) => {
    setSelectedRooms((prev) => ({
      ...prev,
      [timetableId]: roomId,
    }));
  };

  // Step 1: Start Standard Single Session (passes chosen room from card)
  const handleStartSession = async (item) => {
    setErrorMessage("");
    setStartingId(item.id);

    const chosenRoom = selectedRooms[item.id] || item.classroomId;

    if (occupiedRooms.includes(chosenRoom)) {
      showToast(`Room ${chosenRoom} is currently occupied by another session. Please select an available room.`, false);
      setStartingId(null);
      return;
    }

    try {
      const session = await startSession(item.id, chosenRoom, teacher?.teacherId);
      navigate(`/teacher/attendance/${session.id}`);
    } catch (error) {
      console.error(error);
      const msg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Unable to start session. Please check room availability.";
      showToast(msg, false);
      if (teacher) refreshOccupancyAndPending(teacher.teacherId);
    } finally {
      setStartingId(null);
    }
  };

  // Step 1B: Start Combined Sections Session
  const handleCombineSections = async ({ timetableIds, roomId }) => {
    try {
      const combined = await combineSections(
        {
          timetableIds,
          roomId,
          teacherId: teacher?.teacherId,
        },
        teacher?.teacherId
      );
      setIsCombineModalOpen(false);
      navigate(`/teacher/attendance/${combined.id}`);
    } catch (error) {
      throw error;
    }
  };

  // Pending Session Action: Manually Complete (Mark All Present)
  const handleCompletePending = async (session) => {
    setProcessingPendingId(session.id);
    try {
      await completeSessionManually(session.id, teacher?.teacherId);
      showToast(`Session for ${session.subjectCode} (${session.date}) marked Completed with all students Present.`);
      if (teacher) refreshOccupancyAndPending(teacher.teacherId);
    } catch (error) {
      const msg = error.response?.data?.message || "Failed to complete pending session.";
      showToast(msg, false);
    } finally {
      setProcessingPendingId(null);
    }
  };

  // Pending Session Action: Cancel / Not Conducted
  const handleCancelPending = async (session) => {
    const confirmCancel = window.confirm(
      `Are you sure you want to mark the session for ${session.subjectCode} on ${session.date} as Not Conducted?`
    );
    if (!confirmCancel) return;

    setProcessingPendingId(session.id);
    try {
      await cancelSession(session.id, teacher?.teacherId);
      showToast(`Session for ${session.subjectCode} (${session.date}) marked Not Conducted.`);
      if (teacher) refreshOccupancyAndPending(teacher.teacherId);
    } catch (error) {
      const msg = error.response?.data?.message || "Failed to cancel session.";
      showToast(msg, false);
    } finally {
      setProcessingPendingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("teacher");
    navigate("/teacher/login");
  };

  // Filter available (uncompleted) sessions for Combine Sections modal
  const availableTodaySessions = classes.filter(
    (c) => !completedTimetableIds.includes(c.id)
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Top Navigation */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-black text-xl shadow-md shadow-blue-500/20">
              S
            </div>
            <div>
              <h1 className="font-extrabold text-xl text-slate-900 tracking-tight">
                Smart Attend
              </h1>
              <p className="text-xs text-slate-400 font-medium">Teacher Portal</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Reports Navigation */}
            <button
              onClick={() => navigate("/teacher/reports")}
              className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-4 py-2 rounded-xl transition text-xs sm:text-sm"
            >
              <FileText size={16} className="text-blue-600" />
              Attendance Reports
            </button>

            <div className="text-right hidden md:block">
              <div className="font-bold text-slate-900 text-sm">{teacher?.name}</div>
              <div className="text-xs text-slate-500 font-medium">
                ID: {teacher?.teacherId} • {teacher?.department}
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold px-3.5 py-2 rounded-xl transition text-xs sm:text-sm"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto p-6 md:p-8 space-y-8">
        {/* Banner Section */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-900 rounded-3xl p-8 text-white shadow-xl shadow-blue-900/15 relative overflow-hidden">
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-bold text-blue-100 mb-4 border border-white/10">
              <Calendar size={14} />
              {todayDayName}, {todayDateFormatted}
            </div>

            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
              Welcome back, {teacher?.name?.split(" ")[0]}! 👋
            </h2>

            <p className="mt-2 text-blue-100 text-base leading-relaxed">
              Select or change your room before starting attendance. Start single or combined sessions, and resolve any pending sessions.
            </p>
          </div>

          <Sparkles className="absolute -right-8 -bottom-8 w-64 h-64 text-white/5 pointer-events-none" />
        </div>

        {/* Success / Error Banners */}
        {successMessage && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3 text-emerald-800 text-sm font-semibold shadow-sm animate-in fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <div>{successMessage}</div>
          </div>
        )}

        {errorMessage && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3 text-red-700 text-sm font-semibold shadow-sm animate-in fade-in">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div className="flex-1">{errorMessage}</div>
          </div>
        )}

        {/* Active Session In Progress Banner */}
        {activeSession && (
          <div className="bg-emerald-50 border-2 border-emerald-300 rounded-3xl p-6 shadow-md flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 animate-pulse">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-600 flex items-center justify-center text-white flex-shrink-0">
                <Radio className="w-5 h-5 animate-ping" />
              </div>
              <div>
                <h3 className="font-bold text-emerald-950 text-lg">
                  Active Session In Progress
                </h3>
                <p className="text-emerald-700 text-sm">
                  Subject: <span className="font-bold">{activeSession.subjectCode}</span> • Room:{" "}
                  <span className="font-bold">{activeSession.classroomId}</span> • Section:{" "}
                  <span className="font-bold">{activeSession.sectionIds?.join(", ")}</span>
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate(`/teacher/attendance/${activeSession.id}`)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3 rounded-2xl shadow-lg shadow-emerald-600/30 transition whitespace-nowrap"
            >
              Go to Session →
            </button>
          </div>
        )}

        {/* Pending Sessions Section (Kept visible until teacher decides) */}
        {pendingSessions.length > 0 && (
          <div className="bg-amber-50/60 border border-amber-200 rounded-3xl p-6 md:p-8 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-md shadow-amber-500/20">
                  <AlertTriangle size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-black text-amber-950 tracking-tight">
                    Pending / Uncompleted Sessions ({pendingSessions.length})
                  </h3>
                  <p className="text-xs text-amber-800 mt-0.5">
                    These past sessions require your decision. Original session dates and scheduled times are preserved.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
              {pendingSessions.map((pSession) => (
                <div
                  key={pSession.id}
                  className="bg-white rounded-2xl p-5 border border-amber-200 shadow-sm flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <span className="bg-amber-100 text-amber-900 font-extrabold text-xs px-2.5 py-1 rounded-lg border border-amber-200">
                        {pSession.subjectCode}
                      </span>
                      <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
                        {pSession.date ? String(pSession.date) : "Past Session"}
                      </span>
                    </div>

                    <div className="text-sm font-bold text-slate-900">
                      Section {pSession.sectionIds?.join(", ")}
                    </div>

                    <div className="text-xs text-slate-600 space-y-1">
                      <div className="flex items-center gap-1.5">
                        <Clock size={13} className="text-indigo-600" />
                        <span>Scheduled: {pSession.scheduledStartTime} - {pSession.scheduledEndTime}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin size={13} className="text-rose-600" />
                        <span>Room {pSession.classroomId}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions on Pending Session */}
                  <div className="space-y-2 pt-2 border-t border-amber-100">
                    <button
                      onClick={() => handleCompletePending(pSession)}
                      disabled={processingPendingId === pSession.id}
                      className="w-full flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 rounded-xl transition shadow-sm"
                    >
                      <CheckCircle2 size={15} />
                      Complete (Mark All Present)
                    </button>

                    <div className="flex gap-2">
                      <button
                        onClick={() => navigate(`/teacher/attendance/${pSession.id}`)}
                        className="flex-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs py-2 rounded-xl border border-blue-200 transition text-center"
                      >
                        Resume Attendance
                      </button>

                      <button
                        onClick={() => handleCancelPending(pSession)}
                        disabled={processingPendingId === pSession.id}
                        className="px-3 bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-700 font-bold text-xs py-2 rounded-xl border border-slate-200 hover:border-rose-200 transition"
                        title="Mark Not Conducted"
                      >
                        <XCircle size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Today's Classes Header with Combine Sections Action */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <Clock className="w-6 h-6 text-blue-600" />
              Today's Sessions ({todayDayName})
            </h3>
            <p className="text-sm text-slate-500 mt-0.5">
              Change room if needed, then click Start Session.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Combine Sections Button */}
            {availableTodaySessions.length >= 2 && (
              <button
                onClick={() => setIsCombineModalOpen(true)}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold px-5 py-2.5 rounded-2xl shadow-md shadow-purple-500/25 transition text-xs sm:text-sm"
              >
                <Layers size={16} />
                Combine Sections
              </button>
            )}

            <button
              onClick={() => teacher && initializeDashboard(teacher.teacherId)}
              className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-blue-600 bg-white border border-slate-200 px-3 py-2.5 rounded-xl transition shadow-sm"
              title="Refresh schedule"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </div>

        {/* Today's Classes Grid */}
        {loading ? (
          <div className="text-center py-16 text-slate-400">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent mb-3"></div>
            <p className="font-semibold text-slate-600">Loading today's schedule...</p>
          </div>
        ) : classes.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm max-w-xl mx-auto">
            <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-8 h-8" />
            </div>
            <h4 className="text-2xl font-bold text-slate-900">
              No Classes Scheduled Today 🎉
            </h4>
            <p className="text-slate-500 text-sm mt-2 max-w-sm mx-auto">
              You have no active timetable classes scheduled on {todayDayName}.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {classes.map((item) => {
              const isCompleted = completedTimetableIds.includes(item.id);
              const chosenRoom = selectedRooms[item.id] || item.classroomId;
              const isRoomOccupied = occupiedRooms.includes(chosenRoom);
              const isStarting = startingId === item.id;
              const hasActiveSession = !!activeSession && activeSession.timetableId !== item.id;

              return (
                <div
                  key={item.id}
                  className={`bg-white rounded-3xl p-6 border shadow-sm transition duration-200 flex flex-col justify-between ${
                    isCompleted
                      ? "border-emerald-200 bg-emerald-50/20 opacity-90"
                      : "border-slate-200 hover:shadow-md"
                  }`}
                >
                  <div>
                    {/* Card Header: Subject Code & Status */}
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <span className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 font-extrabold text-sm px-3 py-1 rounded-xl border border-blue-100">
                          <BookOpen size={14} />
                          {item.subjectCode}
                        </span>
                        {subjectsMap[item.subjectCode] && (
                          <h4 className="font-bold text-slate-900 text-base mt-2 line-clamp-1">
                            {subjectsMap[item.subjectCode]}
                          </h4>
                        )}
                      </div>

                      <div className="text-right">
                        {isCompleted ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 bg-emerald-100 border border-emerald-200 px-2.5 py-1 rounded-lg">
                            <CheckCircle2 size={12} />
                            Completed
                          </span>
                        ) : (
                          <div className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
                            <Clock size={12} className="text-blue-600" />
                            {item.startTime} - {item.endTime}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Section */}
                    <div className="space-y-3 my-4 text-sm text-slate-600">
                      <div className="flex items-center gap-2">
                        <Users size={16} className="text-amber-600 flex-shrink-0" />
                        <span>
                          Section:{" "}
                          <strong className="text-slate-900">{item.sectionId}</strong>
                        </span>
                      </div>

                      {/* Room Selector BEFORE Start Session */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1 flex items-center gap-1">
                          <MapPin size={13} className="text-rose-600" />
                          Classroom / Room Number:
                        </label>

                        {!isCompleted ? (
                          <div className="relative">
                            <select
                              value={chosenRoom}
                              onChange={(e) => handleRoomChangeForCard(item.id, e.target.value)}
                              className={`w-full border rounded-xl p-2.5 text-xs font-bold appearance-none bg-white focus:ring-2 focus:ring-blue-500 outline-none pr-8 cursor-pointer ${
                                isRoomOccupied
                                  ? "border-rose-300 text-rose-700 bg-rose-50/50"
                                  : "border-slate-300 text-slate-800"
                              }`}
                            >
                              {classrooms.map((c) => {
                                const isOccupied = occupiedRooms.includes(c.roomNumber);
                                return (
                                  <option
                                    key={c.id}
                                    value={c.roomNumber}
                                    disabled={isOccupied}
                                    className={isOccupied ? "text-red-500" : ""}
                                  >
                                    Room {c.roomNumber} {c.building ? `(${c.building})` : ""}{" "}
                                    {isOccupied ? " [Occupied]" : ""}
                                  </option>
                                );
                              })}
                            </select>
                            <ChevronDown
                              size={14}
                              className="absolute right-3 top-3.5 text-slate-400 pointer-events-none"
                            />
                          </div>
                        ) : (
                          <div className="text-xs font-bold text-slate-700 bg-slate-100 px-3 py-2 rounded-xl">
                            Room {item.classroomId}
                          </div>
                        )}

                        {isRoomOccupied && !isCompleted && (
                          <p className="text-[11px] font-semibold text-rose-600 mt-1">
                            ⚠️ Room {chosenRoom} is occupied. Please select another room.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Start Session / Completed Button */}
                  <div className="mt-6">
                    {isCompleted ? (
                      <button
                        onClick={() => navigate("/teacher/reports")}
                        className="w-full flex items-center justify-center gap-2 font-bold py-3.5 px-4 rounded-2xl bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200 transition text-sm"
                      >
                        <FileText size={16} />
                        View Attendance Report
                      </button>
                    ) : (
                      <button
                        onClick={() => handleStartSession(item)}
                        disabled={isStarting || hasActiveSession || isRoomOccupied}
                        className={`w-full flex items-center justify-center gap-2 font-bold py-3.5 px-4 rounded-2xl shadow-lg transition ${
                          hasActiveSession || isRoomOccupied
                            ? "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none"
                            : "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/25"
                        }`}
                      >
                        <Play size={18} fill="currentColor" />
                        {isStarting
                          ? "Opening Session..."
                          : hasActiveSession
                          ? "Another Session Active"
                          : isRoomOccupied
                          ? "Room Occupied"
                          : "Start Session"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Combine Sections Modal */}
      <CombineSectionsModal
        isOpen={isCombineModalOpen}
        onClose={() => setIsCombineModalOpen(false)}
        onCombine={handleCombineSections}
        todaySessions={availableTodaySessions}
        classrooms={classrooms}
        occupiedRooms={occupiedRooms}
        subjectsMap={subjectsMap}
      />
    </div>
  );
}