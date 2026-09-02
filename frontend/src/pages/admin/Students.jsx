import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, Camera, GraduationCap, CheckCircle2, RefreshCcw, XCircle } from "lucide-react";

import StudentFormModal from "../../components/student/StudentFormModal";
import FaceRegistrationModal from "../../components/student/FaceRegistrationModal";

import {
  getAllStudents,
  addStudent,
  updateStudent,
  deleteStudent,
  permanentDeleteStudent,
  getDeletedStudents,
  restoreStudent,
} from "../../services/studentService";

export default function Students() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [faceModalStudent, setFaceModalStudent] = useState(null);
  const [isFaceModalOpen, setIsFaceModalOpen] = useState(false);
  const [showDeleted, setShowDeleted] = useState(false);

  useEffect(() => {
    fetchStudents();
  }, [showDeleted]);

  const fetchStudents = async () => {
    try {
      const data = showDeleted
        ? await getDeletedStudents()
        : await getAllStudents();

      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveStudent = async (student) => {
    try {
      if (selectedStudent) {
        await updateStudent(selectedStudent.id, student);
        alert("Student updated successfully!");
      } else {
        await addStudent(student);
        alert("Student registered successfully!");
      }

      fetchStudents();
      setSelectedStudent(null);
      setIsModalOpen(false);
    } catch (error) {
      alert(error.response?.data?.message || "Operation failed");
    }
  };

  const handleDeleteStudent = async (id) => {
    if (
      !window.confirm(
        `Soft Delete Student?\n\nThe student will be hidden from active lists, but face embeddings and historical records are preserved.\n\nContinue?`
      )
    )
      return;

    try {
      await deleteStudent(id);
      alert("Student moved to deleted list.");
      await fetchStudents();
    } catch (error) {
      alert(error.response?.data?.message || "Delete failed");
    }
  };

  const handlePermanentDelete = async (student) => {
    if (
      !window.confirm(
        `Permanently Delete ${student.name}?\n\nThis will permanently remove the student record, dataset photos, and face embeddings.\n\nContinue?`
      )
    )
      return;

    try {
      await permanentDeleteStudent(student.id);
      alert("Student permanently deleted.");
      await fetchStudents();
    } catch (error) {
      alert(error.response?.data || "Permanent delete failed");
    }
  };

  const handleRestore = async (student) => {
    if (!window.confirm(`Restore student ${student.name} to active roster?`))
      return;

    try {
      await restoreStudent(student.id);
      alert("Student restored successfully!");
      await fetchStudents();
    } catch (error) {
      alert(error.response?.data || "Restore failed");
    }
  };

  const handleOpenFaceRegistration = (student) => {
    setFaceModalStudent(student);
    setIsFaceModalOpen(true);
  };

  const handleFaceRegistrationSuccess = async () => {
    await fetchStudents();
  };

  const filteredStudents = students.filter(
    (student) =>
      student.usn?.toLowerCase().includes(search.toLowerCase()) ||
      student.name?.toLowerCase().includes(search.toLowerCase()) ||
      student.department?.toLowerCase().includes(search.toLowerCase()) ||
      student.section?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <GraduationCap className="w-8 h-8 text-blue-600" />
            Student Directory & Facial AI
          </h1>
          <p className="text-slate-500 text-sm mt-1 font-medium">
            Manage enrolled students and multi-angle facial recognition embeddings
          </p>
        </div>

        {!showDeleted && (
          <button
            onClick={() => {
              setSelectedStudent(null);
              setIsModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-sm px-6 py-3.5 rounded-2xl shadow-lg shadow-blue-500/25 transition duration-200 cursor-pointer"
          >
            <Plus size={18} />
            Add Student
          </button>
        )}
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        {/* Active vs Deleted Filter Tabs */}
        <div className="flex items-center gap-2 bg-slate-200/70 p-1.5 rounded-2xl border border-slate-300/60">
          <button
            onClick={() => setShowDeleted(false)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              !showDeleted
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Active Students ({showDeleted ? "..." : students.length})
          </button>

          <button
            onClick={() => setShowDeleted(true)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              showDeleted
                ? "bg-rose-600 text-white shadow-sm"
                : "text-slate-600 hover:text-rose-600"
            }`}
          >
            Archived / Deleted ({showDeleted ? students.length : "..."})
          </button>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search
            className="absolute left-3.5 top-3.5 text-slate-400"
            size={18}
          />
          <input
            type="text"
            placeholder="Search USN, name, dept, section..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
          />
        </div>
      </div>

      {/* Student Data Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200/90 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                <th className="px-6 py-4">Student</th>
                <th className="px-6 py-4">USN</th>
                <th className="px-6 py-4">Department</th>
                <th className="px-6 py-4">Sem & Section</th>
                <th className="px-6 py-4">Facial Enrollment</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredStudents.map((student) => (
                <tr
                  key={student.id}
                  className="hover:bg-blue-50/40 transition duration-150"
                >
                  {/* Name & Avatar */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-600 text-white font-black text-sm flex items-center justify-center shadow-xs flex-shrink-0">
                        {student.name?.charAt(0)?.toUpperCase() || "S"}
                      </div>
                      <div>
                        <div className="font-extrabold text-slate-900">
                          {student.name}
                        </div>
                        <div className="text-xs text-slate-400 font-mono">
                          {student.usn}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* USN */}
                  <td className="px-6 py-4 font-mono font-bold text-slate-700">
                    <span className="bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg text-xs">
                      {student.usn}
                    </span>
                  </td>

                  {/* Department */}
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 border border-blue-200/60 px-2.5 py-1 rounded-lg text-xs font-bold">
                      {student.department || "General"}
                    </span>
                  </td>

                  {/* Semester & Section */}
                  <td className="px-6 py-4 font-semibold text-slate-700">
                    Sem {student.semester || 1} • Section {student.section || "A"}
                  </td>

                  {/* Facial Enrollment Status */}
                  <td className="px-6 py-4">
                    {student.registered ? (
                      <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-xl text-xs font-extrabold">
                        <CheckCircle2 size={13} className="text-emerald-600" />
                        Registered
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1 rounded-xl text-xs font-bold">
                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                        Pending Face Scan
                      </span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      {showDeleted ? (
                        <>
                          <button
                            onClick={() => handleRestore(student)}
                            className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-xl transition cursor-pointer"
                            title="Restore Student"
                          >
                            <RefreshCcw size={17} />
                          </button>

                          <button
                            onClick={() => handlePermanentDelete(student)}
                            className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer"
                            title="Permanently Delete Records"
                          >
                            <XCircle size={17} />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => {
                              setSelectedStudent(student);
                              setIsModalOpen(true);
                            }}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition cursor-pointer"
                            title="Edit Student Info"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            onClick={() => handleOpenFaceRegistration(student)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold transition shadow-xs cursor-pointer ${
                              student.registered
                                ? "bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200"
                                : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-emerald-600/20"
                            }`}
                            title={
                              student.registered
                                ? "Update or Re-register Face"
                                : "Scan 5 Angles with Camera"
                            }
                          >
                            <Camera size={14} />
                            {student.registered ? "Retake" : "Scan Face"}
                          </button>

                          <button
                            onClick={() => handleDeleteStudent(student.id)}
                            className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer"
                            title="Soft Delete"
                          >
                            <Trash2 size={17} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {filteredStudents.length === 0 && (
                <tr>
                  <td
                    colSpan="6"
                    className="text-center py-16 text-slate-400 font-medium text-sm"
                  >
                    <GraduationCap className="w-10 h-10 mx-auto mb-2 opacity-30 text-slate-400" />
                    No students found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <StudentFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setSelectedStudent(null);
          setIsModalOpen(false);
        }}
        onSave={handleSaveStudent}
        student={selectedStudent}
      />

      <FaceRegistrationModal
        isOpen={isFaceModalOpen}
        onClose={() => {
          setIsFaceModalOpen(false);
          setFaceModalStudent(null);
        }}
        student={faceModalStudent}
        onRegistrationSuccess={handleFaceRegistrationSuccess}
      />
    </div>
  );
}