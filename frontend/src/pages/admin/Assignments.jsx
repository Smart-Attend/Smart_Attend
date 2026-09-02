import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, ClipboardList, BookOpen, Users, School } from "lucide-react";

import AssignmentFormModal from "../../components/assignment/AssignmentFormModal";
import { getAllTeachers } from "../../services/teacherService";
import { getAllSections } from "../../services/sectionService";
import {
  getAllAssignments,
  addAssignment,
  updateAssignment,
  deleteAssignment,
} from "../../services/assignmentService";

export default function Assignments() {
  const [assignments, setAssignments] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [sections, setSections] = useState([]);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);

  useEffect(() => {
    fetchAssignments();
    fetchTeachers();
    fetchSections();
  }, []);

  const fetchAssignments = async () => {
    try {
      const data = await getAllAssignments();
      setAssignments(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTeachers = async () => {
    try {
      const data = await getAllTeachers();
      setTeachers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSections = async () => {
    try {
      const data = await getAllSections();
      setSections(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveAssignment = async (assignment) => {
    try {
      if (selectedAssignment) {
        await updateAssignment(selectedAssignment.id, assignment);
        alert("Assignment updated successfully!");
      } else {
        await addAssignment(assignment);
        alert("Assignment added successfully!");
      }

      await fetchAssignments();
      setSelectedAssignment(null);
      setIsModalOpen(false);
    } catch (error) {
      alert(error.response?.data?.message || "Operation failed");
    }
  };

  const handleDeleteAssignment = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this assignment?"
    );
    if (!confirmDelete) return;

    try {
      await deleteAssignment(id);
      alert("Assignment deleted successfully!");
      await fetchAssignments();
    } catch (error) {
      alert(error.response?.data?.message || "Delete failed");
    }
  };

  const getTeacherDisplayName = (teacherId) => {
    if (!teacherId) return "Unassigned";
    const teacher = (teachers || []).find(
      (t) => t && (t.teacherId === teacherId || t.id === teacherId)
    );
    return teacher?.name || String(teacherId);
  };

  const getSectionDisplay = (sectionId) => {
    if (!sectionId) return "";
    const section = (sections || []).find(
      (s) => s && (s.id === sectionId || s.section === sectionId)
    );
    if (!section) return String(sectionId);
    const dept = section.department || "";
    const sem = section.semester ? `Sem ${section.semester}` : "";
    const sec = section.section ? `(${section.section})` : "";
    return [dept, sem, sec].filter(Boolean).join(" ");
  };

  const filteredAssignments = (assignments || []).filter((assignment) => {
    if (!assignment) return false;
    const query = (search || "").toLowerCase().trim();
    const teacherDisplayName = getTeacherDisplayName(assignment.teacherId);
    const teacherName = (teacherDisplayName ? String(teacherDisplayName) : "").toLowerCase();
    const subjectCode = (assignment.subjectCode ? String(assignment.subjectCode) : "").toLowerCase();
    const teacherId = (assignment.teacherId ? String(assignment.teacherId) : "").toLowerCase();
    const sectionsMatch = Array.isArray(assignment.sectionIds)
      ? assignment.sectionIds.some((secId) => {
          const secStr = (getSectionDisplay(secId) || "").toLowerCase();
          return secStr.includes(query);
        })
      : false;

    return (
      teacherName.includes(query) ||
      subjectCode.includes(query) ||
      teacherId.includes(query) ||
      sectionsMatch
    );
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <ClipboardList className="w-8 h-8 text-blue-600" />
            Teacher Course Allocations
          </h1>
          <p className="text-slate-500 text-sm mt-1 font-medium">
            Assign faculty members to specific subjects, departments, and class sections
          </p>
        </div>

        <button
          onClick={() => {
            setSelectedAssignment(null);
            setIsModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-sm px-6 py-3.5 rounded-2xl shadow-lg shadow-blue-500/25 transition duration-200 cursor-pointer"
        >
          <Plus size={18} />
          Add Allocation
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
            placeholder="Search by teacher, subject code, section..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
          />
        </div>

        <div className="text-xs font-bold text-slate-500">
          Showing <span className="text-slate-900 font-extrabold">{filteredAssignments.length}</span> of {assignments.length} course allocations
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200/90 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                <th className="px-6 py-4">Faculty Member</th>
                <th className="px-6 py-4">Assigned Subject</th>
                <th className="px-6 py-4">Assigned Sections</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredAssignments.map((assignment, index) => {
                const teacherName = getTeacherDisplayName(assignment?.teacherId);
                const teacherInitial = teacherName && typeof teacherName === "string" && teacherName.trim()
                  ? teacherName.trim().charAt(0).toUpperCase()
                  : "T";
                const assignmentId = assignment?.id || assignment?._id || index;

                return (
                  <tr
                    key={assignmentId}
                    className="hover:bg-blue-50/40 transition duration-150"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-600 to-blue-600 text-white font-black text-sm flex items-center justify-center shadow-xs flex-shrink-0">
                          {teacherInitial}
                        </div>
                        <div>
                          <div className="font-extrabold text-slate-900">
                            {teacherName}
                          </div>
                          <div className="text-xs text-slate-400 font-mono font-bold">
                            ID: {assignment?.teacherId || "N/A"}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="font-extrabold text-blue-700 bg-blue-50 border border-blue-200/60 px-3 py-1.5 rounded-xl text-xs">
                        {assignment?.subjectCode || "N/A"}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1.5 max-w-md">
                        {Array.isArray(assignment?.sectionIds) && assignment.sectionIds.length > 0 ? (
                          assignment.sectionIds.map((secId, sIdx) => (
                            <span
                              key={secId ? String(secId) : sIdx}
                              className="bg-slate-100 text-slate-800 border border-slate-200 px-2.5 py-1 rounded-lg text-xs font-bold"
                            >
                              {getSectionDisplay(secId)}
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-400 text-xs italic">
                            No sections assigned
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedAssignment(assignment);
                            setIsModalOpen(true);
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition cursor-pointer"
                          title="Edit Allocation"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleDeleteAssignment(assignment?.id || assignment?._id)}
                          className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer"
                          title="Delete Allocation"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredAssignments.length === 0 && (
                <tr>
                  <td
                    colSpan="4"
                    className="text-center py-16 text-slate-400 font-medium text-sm"
                  >
                    <ClipboardList className="w-10 h-10 mx-auto mb-2 opacity-30 text-slate-400" />
                    No course allocations found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assignment Modal */}
      <AssignmentFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedAssignment(null);
        }}
        onSave={handleSaveAssignment}
        assignment={selectedAssignment}
      />
    </div>
  );
}
