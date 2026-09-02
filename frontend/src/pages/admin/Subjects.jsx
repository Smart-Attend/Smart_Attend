import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, BookOpen, Building } from "lucide-react";

import SubjectFormModal from "../../components/subject/SubjectFormModal";

import {
  getAllSubjects,
  addSubject,
  updateSubject,
  deleteSubject,
} from "../../services/subjectService";

const DEPT_COLORS = {
  CSE: "bg-blue-50 text-blue-800 border-blue-200",
  ISE: "bg-purple-50 text-purple-800 border-purple-200",
  AIML: "bg-emerald-50 text-emerald-800 border-emerald-200",
  ECE: "bg-amber-50 text-amber-800 border-amber-200",
  EEE: "bg-indigo-50 text-indigo-800 border-indigo-200",
  MECH: "bg-rose-50 text-rose-800 border-rose-200",
  CIVIL: "bg-orange-50 text-orange-800 border-orange-200",
  AIDS: "bg-teal-50 text-teal-800 border-teal-200",
};

export default function Subjects() {
  const [subjects, setSubjects] = useState([]);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState(null);

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      const data = await getAllSubjects();
      setSubjects(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveSubject = async (subject) => {
    try {
      if (selectedSubject) {
        await updateSubject(selectedSubject.id, subject);
        alert("Subject updated successfully!");
      } else {
        await addSubject(subject);
        alert("Subject added successfully!");
      }

      fetchSubjects();
      setSelectedSubject(null);
      setIsModalOpen(false);
    } catch (error) {
      alert(error.response?.data?.message || "Operation failed");
    }
  };

  const handleDeleteSubject = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this subject?"
    );
    if (!confirmDelete) return;

    try {
      await deleteSubject(id);
      alert("Subject deleted successfully!");
      fetchSubjects();
    } catch (error) {
      alert(error.response?.data?.message || "Delete failed");
    }
  };

  // Helper to extract department list from subject
  const getSubjectDepts = (subject) => {
    if (Array.isArray(subject.departments) && subject.departments.length > 0) {
      return subject.departments;
    }
    if (typeof subject.department === "string" && subject.department.trim()) {
      return subject.department.split(",").map((d) => d.trim()).filter(Boolean);
    }
    return [];
  };

  const filteredSubjects = subjects.filter((subject) => {
    const query = search.toLowerCase();
    const depts = getSubjectDepts(subject);
    const deptMatch = depts.some((d) => d.toLowerCase().includes(query));

    return (
      subject.subjectCode?.toLowerCase().includes(query) ||
      subject.subjectName?.toLowerCase().includes(query) ||
      deptMatch ||
      String(subject.semester).includes(query)
    );
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-blue-600" />
            Curriculum Subjects
          </h1>
          <p className="text-slate-500 text-sm mt-1 font-medium">
            Manage academic subjects, course codes, and multi-department offerings
          </p>
        </div>

        <button
          onClick={() => {
            setSelectedSubject(null);
            setIsModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-sm px-6 py-3.5 rounded-2xl shadow-lg shadow-blue-500/25 transition duration-200 cursor-pointer"
        >
          <Plus size={18} />
          Add Subject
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
            placeholder="Search by code, name, department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
          />
        </div>

        <div className="text-xs font-bold text-slate-500">
          Showing <span className="text-slate-900 font-extrabold">{filteredSubjects.length}</span> of {subjects.length} subjects
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                <th className="px-6 py-4">Subject Code</th>
                <th className="px-6 py-4">Subject Name</th>
                <th className="px-6 py-4">Departments</th>
                <th className="px-6 py-4">Semester</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredSubjects.map((subject) => {
                const depts = getSubjectDepts(subject);
                return (
                  <tr
                    key={subject.id}
                    className="hover:bg-blue-50/40 transition duration-150"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="font-extrabold text-blue-700 bg-blue-50 border border-blue-100 px-3 py-1 rounded-xl text-xs">
                        {subject.subjectCode}
                      </span>
                    </td>

                    <td className="px-6 py-4 font-bold text-slate-900">
                      {subject.subjectName}
                    </td>

                    {/* Multi-Department Badges */}
                    <td className="px-6 py-4">
                      {depts.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5 max-w-sm">
                          {depts.map((d) => (
                            <span
                              key={d}
                              className={`inline-flex items-center gap-1 border px-2.5 py-0.5 rounded-lg text-xs font-bold ${
                                DEPT_COLORS[d] ||
                                "bg-slate-50 text-slate-700 border-slate-200"
                              }`}
                            >
                              <Building size={11} className="opacity-70" />
                              {d}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-400 text-xs italic">
                          No department
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap font-semibold text-slate-700">
                      Sem {subject.semester}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedSubject(subject);
                            setIsModalOpen(true);
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition"
                          title="Edit Subject"
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          onClick={() => handleDeleteSubject(subject.id)}
                          className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition"
                          title="Delete Subject"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredSubjects.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    className="text-center py-12 text-slate-400 font-medium text-sm"
                  >
                    No subjects found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <SubjectFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedSubject(null);
        }}
        onSave={handleSaveSubject}
        subject={selectedSubject}
      />
    </div>
  );
}