import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, Users, Mail, Building, ShieldCheck } from "lucide-react";

import TeacherFormModal from "../../components/teacher/TeacherFormModal";
import {
  getAllTeachers,
  addTeacher,
  updateTeacher,
  deleteTeacher,
} from "../../services/teacherService";

export default function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null);

  const handleAddTeacher = async (teacher) => {
    try {
      if (selectedTeacher) {
        await updateTeacher(selectedTeacher.id, teacher);
        alert("Teacher updated successfully!");
      } else {
        await addTeacher(teacher);
        alert("Teacher added successfully!");
      }

      fetchTeachers();
      setIsModalOpen(false);
      setSelectedTeacher(null);
    } catch (error) {
      alert(error.response?.data?.message || "Operation failed");
    }
  };

  const handleDeleteTeacher = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this teacher?"
    );
    if (!confirmDelete) return;

    try {
      await deleteTeacher(id);
      alert("Teacher deleted successfully!");
      fetchTeachers();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete teacher");
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    try {
      const data = await getAllTeachers();
      setTeachers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredTeachers = teachers.filter(
    (teacher) =>
      teacher.name?.toLowerCase().includes(search.toLowerCase()) ||
      teacher.email?.toLowerCase().includes(search.toLowerCase()) ||
      teacher.teacherId?.toLowerCase().includes(search.toLowerCase()) ||
      teacher.department?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <Users className="w-8 h-8 text-blue-600" />
            Teachers & Faculty
          </h1>
          <p className="text-slate-500 text-sm mt-1 font-medium">
            Manage faculty members, departments, roles, and credentials
          </p>
        </div>

        <button
          onClick={() => {
            setSelectedTeacher(null);
            setIsModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-sm px-6 py-3.5 rounded-2xl shadow-lg shadow-blue-500/25 transition duration-200 cursor-pointer"
        >
          <Plus size={18} />
          Add Teacher
        </button>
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
            placeholder="Search by teacher ID, name, email, dept..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
          />
        </div>

        <div className="text-xs font-bold text-slate-500">
          Showing <span className="text-slate-900 font-extrabold">{filteredTeachers.length}</span> of {teachers.length} faculty members
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200/90 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                <th className="px-6 py-4">Faculty Member</th>
                <th className="px-6 py-4">Teacher ID</th>
                <th className="px-6 py-4">Email Address</th>
                <th className="px-6 py-4">Department</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredTeachers.map((teacher) => (
                <tr
                  key={teacher.id}
                  className="hover:bg-blue-50/40 transition duration-150"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-black text-sm flex items-center justify-center shadow-xs flex-shrink-0">
                        {teacher.name?.charAt(0)?.toUpperCase() || "T"}
                      </div>
                      <div>
                        <div className="font-extrabold text-slate-900">
                          {teacher.name}
                        </div>
                        <div className="text-xs text-slate-400 font-medium">
                          {teacher.email}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-4 font-bold text-slate-700">
                    <span className="bg-slate-100 text-slate-800 border border-slate-200 px-3 py-1 rounded-xl text-xs font-mono font-bold">
                      {teacher.teacherId}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-slate-600 font-medium">
                    <div className="flex items-center gap-1.5">
                      <Mail size={14} className="text-slate-400" />
                      <span>{teacher.email}</span>
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 border border-blue-200/60 px-2.5 py-1 rounded-lg text-xs font-bold">
                      <Building size={12} />
                      {teacher.department || "General"}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-extrabold border ${
                        teacher.role === "HOD"
                          ? "bg-purple-50 text-purple-700 border-purple-200"
                          : "bg-emerald-50 text-emerald-700 border-emerald-200"
                      }`}
                    >
                      <ShieldCheck size={12} />
                      {teacher.role || "TEACHER"}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedTeacher(teacher);
                          setIsModalOpen(true);
                        }}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition cursor-pointer"
                        title="Edit Teacher"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        onClick={() => handleDeleteTeacher(teacher.id)}
                        className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer"
                        title="Delete Teacher"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredTeachers.length === 0 && (
                <tr>
                  <td
                    colSpan="6"
                    className="text-center py-16 text-slate-400 font-medium text-sm"
                  >
                    <Users className="w-10 h-10 mx-auto mb-2 opacity-30 text-slate-400" />
                    No teachers match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <TeacherFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedTeacher(null);
        }}
        onSave={handleAddTeacher}
        teacher={selectedTeacher}
      />
    </div>
  );
}