import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, Calendar, Clock, MapPin, BookOpen, Users, UserCheck } from "lucide-react";

import TimetableFormModal from "../../components/timetable/TimetableFormModal";

import {
  getAllTimetables,
  addTimetable,
  updateTimetable,
  deleteTimetable,
} from "../../services/timetableService";
import { getAllTeachers } from "../../services/teacherService";
import { getAllSubjects } from "../../services/subjectService";

const DAYS = [
  { id: "ALL", label: "All Days" },
  { id: "MONDAY", label: "Monday" },
  { id: "TUESDAY", label: "Tuesday" },
  { id: "WEDNESDAY", label: "Wednesday" },
  { id: "THURSDAY", label: "Thursday" },
  { id: "FRIDAY", label: "Friday" },
  { id: "SATURDAY", label: "Saturday" },
  { id: "SUNDAY", label: "Sunday" },
];

const DAY_COLORS = {
  MONDAY: "bg-blue-100 text-blue-800 border-blue-200",
  TUESDAY: "bg-emerald-100 text-emerald-800 border-emerald-200",
  WEDNESDAY: "bg-purple-100 text-purple-800 border-purple-200",
  THURSDAY: "bg-amber-100 text-amber-800 border-amber-200",
  FRIDAY: "bg-indigo-100 text-indigo-800 border-indigo-200",
  SATURDAY: "bg-rose-100 text-rose-800 border-rose-200",
  SUNDAY: "bg-slate-100 text-slate-800 border-slate-200",
};

export default function Timetable() {
  const [timetables, setTimetables] = useState([]);
  const [teachersMap, setTeachersMap] = useState({});
  const [subjectsMap, setSubjectsMap] = useState({});
  const [search, setSearch] = useState("");
  const [selectedDay, setSelectedDay] = useState("ALL");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTimetable, setSelectedTimetable] = useState(null);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    fetchTimetables();
    fetchMetadata();
  }, []);

  const showToast = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const fetchMetadata = async () => {
    try {
      const [teachers, subjects] = await Promise.all([
        getAllTeachers(),
        getAllSubjects(),
      ]);

      const tMap = {};
      if (Array.isArray(teachers)) {
        teachers.forEach((t) => {
          tMap[t.teacherId] = t.name;
        });
      }
      setTeachersMap(tMap);

      const sMap = {};
      if (Array.isArray(subjects)) {
        subjects.forEach((s) => {
          sMap[s.subjectCode] = s.subjectName;
        });
      }
      setSubjectsMap(sMap);
    } catch (err) {
      console.error("Error loading timetable metadata:", err);
    }
  };

  const fetchTimetables = async () => {
    try {
      const data = await getAllTimetables();
      setTimetables(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      showToast("Unable to load weekly timetables.", "error");
    }
  };

  const handleSaveTimetable = async (timetableData) => {
    if (selectedTimetable) {
      await updateTimetable(selectedTimetable.id, timetableData);
      showToast("Timetable entry updated successfully!");
    } else {
      await addTimetable(timetableData);
      showToast("Timetable entry added successfully!");
    }

    await fetchTimetables();
    setSelectedTimetable(null);
    setIsModalOpen(false);
  };

  const handleDeleteTimetable = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this timetable entry?"
    );
    if (!confirmDelete) return;

    try {
      await deleteTimetable(id);
      showToast("Timetable entry deleted successfully!");
      fetchTimetables();
    } catch (error) {
      showToast(
        error.response?.data?.message || "Delete failed",
        "error"
      );
    }
  };

  // Filter by Day tab and Search term
  const filteredTimetable = timetables.filter((t) => {
    const matchesDay = selectedDay === "ALL" || t.dayOfWeek === selectedDay;
    if (!matchesDay) return false;

    if (!search.trim()) return true;
    const query = search.toLowerCase();
    const teacherName = (teachersMap[t.teacherId] || "").toLowerCase();
    const subjectName = (subjectsMap[t.subjectCode] || "").toLowerCase();

    return (
      (t.teacherId && t.teacherId.toLowerCase().includes(query)) ||
      (t.subjectCode && t.subjectCode.toLowerCase().includes(query)) ||
      (t.sectionId && t.sectionId.toLowerCase().includes(query)) ||
      (t.classroomId && t.classroomId.toLowerCase().includes(query)) ||
      (t.dayOfWeek && t.dayOfWeek.toLowerCase().includes(query)) ||
      teacherName.includes(query) ||
      subjectName.includes(query)
    );
  });

  const getDayCount = (dayId) => {
    if (dayId === "ALL") return timetables.length;
    return timetables.filter((t) => t.dayOfWeek === dayId).length;
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Toast Notification */}
      {notification && (
        <div
          className={`fixed bottom-8 right-8 z-50 px-6 py-4 rounded-2xl shadow-xl border flex items-center gap-3 animate-in slide-in-from-bottom-5 duration-300 ${
            notification.type === "error"
              ? "bg-red-50 text-red-700 border-red-200"
              : "bg-emerald-50 text-emerald-800 border-emerald-200"
          }`}
        >
          <div className="font-semibold">{notification.message}</div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            <Calendar className="w-8 h-8 text-blue-600" />
            Timetable Management
          </h1>
          <p className="text-slate-500 mt-1">
            Manage weekly schedules and classroom allocations
          </p>
        </div>

        <button
          onClick={() => {
            setSelectedTimetable(null);
            setIsModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold px-6 py-3.5 rounded-2xl shadow-lg shadow-blue-500/25 transition duration-200"
        >
          <Plus size={20} />
          Add Timetable Entry
        </button>
      </div>

      {/* Day of Week Filter Tabs */}
      <div className="flex overflow-x-auto gap-2 pb-2 mb-6 scrollbar-none">
        {DAYS.map((d) => {
          const count = getDayCount(d.id);
          const isActive = selectedDay === d.id;
          return (
            <button
              key={d.id}
              onClick={() => setSelectedDay(d.id)}
              className={`px-4 py-2.5 rounded-xl font-semibold text-sm whitespace-nowrap transition flex items-center gap-2 ${
                isActive
                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                  : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200"
              }`}
            >
              <span>{d.label}</span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search and Stats Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="relative w-full sm:w-96">
          <Search
            className="absolute left-3.5 top-3.5 text-slate-400"
            size={18}
          />
          <input
            type="text"
            placeholder="Search by teacher, subject, section, room..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
          />
        </div>

        <div className="text-sm font-medium text-slate-500">
          Showing <span className="font-bold text-slate-800">{filteredTimetable.length}</span> scheduled entries
        </div>
      </div>

      {/* Timetable Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                <th className="px-6 py-4">Day</th>
                <th className="px-6 py-4">Time</th>
                <th className="px-6 py-4">Subject</th>
                <th className="px-6 py-4">Section</th>
                <th className="px-6 py-4">Teacher</th>
                <th className="px-6 py-4">Room</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTimetable.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-blue-50/40 transition duration-150"
                >
                  {/* Day */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${
                        DAY_COLORS[item.dayOfWeek] || "bg-gray-100 text-gray-800 border-gray-200"
                      }`}
                    >
                      {item.dayOfWeek}
                    </span>
                  </td>

                  {/* Time Slot */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5 font-bold text-slate-800 bg-slate-100 px-3 py-1 rounded-xl text-sm">
                      <Clock className="w-3.5 h-3.5 text-blue-600" />
                      {item.startTime} - {item.endTime}
                    </div>
                  </td>

                  {/* Subject */}
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-900 flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-blue-600 flex-shrink-0" />
                      <span>{item.subjectCode}</span>
                    </div>
                    {subjectsMap[item.subjectCode] && (
                      <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                        {subjectsMap[item.subjectCode]}
                      </div>
                    )}
                  </td>

                  {/* Section */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-lg text-xs font-bold">
                      <Users className="w-3 h-3 text-amber-600" />
                      Section {item.sectionId}
                    </span>
                  </td>

                  {/* Teacher */}
                  <td className="px-6 py-4">
                    <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                      <UserCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      <span>{item.teacherId}</span>
                    </div>
                    {teachersMap[item.teacherId] && (
                      <div className="text-xs text-slate-500 mt-0.5">
                        {teachersMap[item.teacherId]}
                      </div>
                    )}
                  </td>

                  {/* Classroom */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-800 px-3 py-1 rounded-xl text-xs font-bold border border-slate-200">
                      <MapPin className="w-3 h-3 text-red-500" />
                      Room {item.classroomId}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedTimetable(item);
                          setIsModalOpen(true);
                        }}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition"
                        title="Edit Entry"
                      >
                        <Pencil size={18} />
                      </button>

                      <button
                        onClick={() => handleDeleteTimetable(item.id)}
                        className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition"
                        title="Delete Entry"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredTimetable.length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center py-16 text-slate-400">
                    <Calendar className="w-12 h-12 mx-auto mb-3 opacity-40 text-slate-400" />
                    <p className="text-base font-semibold text-slate-600">
                      No timetable entries found
                    </p>
                    <p className="text-sm text-slate-400 mt-1">
                      {selectedDay !== "ALL"
                        ? `No scheduled entries on ${selectedDay}. Click '+ Add Timetable Entry' to create one.`
                        : "Click '+ Add Timetable Entry' above to configure the weekly schedule."}
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <TimetableFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedTimetable(null);
        }}
        onSave={handleSaveTimetable}
        timetable={selectedTimetable}
      />
    </div>
  );
}