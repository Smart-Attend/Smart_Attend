import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";

import AssignmentFormModal from "../../components/assignment/AssignmentFormModal";

import {
  getAllAssignments,
  addAssignment,
  updateAssignment,
  deleteAssignment,
} from "../../services/assignmentService";

export default function Assignments() {
  const [assignments, setAssignments] = useState([]);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      const data = await getAllAssignments();
      setAssignments(data);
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

      fetchAssignments();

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

      fetchAssignments();

    } catch (error) {
      alert(error.response?.data?.message || "Delete failed");
    }
  };

  const filteredAssignments = assignments.filter(
    (assignment) =>
      assignment.teacherId
        ?.toLowerCase()
        .includes(search.toLowerCase()) ||
      assignment.subjectCode
        ?.toLowerCase()
        .includes(search.toLowerCase())
  );

  return (
    <div className="p-8">

      {/* Header */}

      <div className="flex justify-between items-center mb-8">

        <div>

          <h1 className="text-3xl font-bold text-gray-800">
            Teacher Assignments
          </h1>

          <p className="text-gray-500 mt-1">
            Manage teacher assignments
          </p>

        </div>

        <button
          onClick={() => {
            setSelectedAssignment(null);
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl shadow"
        >
          <Plus size={20} />
          Add Assignment
        </button>

      </div>

      {/* Search */}

      <div className="relative w-80 mb-6">

        <Search
          className="absolute left-3 top-3 text-gray-400"
          size={18}
        />

        <input
          type="text"
          placeholder="Search assignment..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border rounded-xl py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

      </div>

      {/* Table */}

      <div className="overflow-hidden rounded-2xl shadow bg-white">

        <table className="w-full">

          <thead className="bg-blue-600 text-white">

            <tr>

              <th className="text-left px-6 py-4">
                Teacher ID
              </th>

              <th className="text-left px-6 py-4">
                Subject
              </th>

              <th className="text-left px-6 py-4">
                Sections
              </th>

              <th className="text-left px-6 py-4">
                Classrooms
              </th>

              <th className="text-center px-6 py-4">
                Actions
              </th>

            </tr>

          </thead>

          <tbody>

            {filteredAssignments.map((assignment) => (

              <tr
                key={assignment.id}
                className="border-b hover:bg-gray-50"
              >

                <td className="px-6 py-4">
                  {assignment.teacherId}
                </td>

                <td className="px-6 py-4">
                  {assignment.subjectCode}
                </td>

                <td className="px-6 py-4">
                  {assignment.sectionIds?.join(", ")}
                </td>

                <td className="px-6 py-4">
                  {assignment.classroomIds?.join(", ")}
                </td>

                <td className="px-6 py-4">

                  <div className="flex justify-center gap-4">

                    <button
                      onClick={() => {
                        setSelectedAssignment(assignment);
                        setIsModalOpen(true);
                      }}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <Pencil size={18} />
                    </button>

                    <button
                      onClick={() =>
                        handleDeleteAssignment(assignment.id)
                      }
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 size={18} />
                    </button>

                  </div>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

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