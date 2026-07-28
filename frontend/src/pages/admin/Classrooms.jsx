import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";

import ClassroomFormModal from "../../components/classroom/ClassroomFormModal";

import {
  getAllClassrooms,
  addClassroom,
  updateClassroom,
  deleteClassroom,
} from "../../services/classroomService";

export default function Classrooms() {
  const [classrooms, setClassrooms] = useState([]);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedClassroom, setSelectedClassroom] = useState(null);

  useEffect(() => {
    fetchClassrooms();
  }, []);

  const fetchClassrooms = async () => {
    try {
      const data = await getAllClassrooms();
      setClassrooms(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveClassroom = async (classroom) => {
    try {
      if (selectedClassroom) {
        await updateClassroom(selectedClassroom.id, classroom);
        alert("Classroom updated successfully!");
      } else {
        await addClassroom(classroom);
        alert("Classroom added successfully!");
      }

      fetchClassrooms();
      setSelectedClassroom(null);
      setIsModalOpen(false);
    } catch (error) {
      alert(error.response?.data?.message || "Operation failed");
    }
  };

  const handleDeleteClassroom = async (id) => {
    if (!window.confirm("Delete this classroom?")) return;

    try {
      await deleteClassroom(id);
      alert("Classroom deleted successfully!");
      fetchClassrooms();
    } catch (error) {
      alert(error.response?.data?.message || "Delete failed");
    }
  };

  const filteredClassrooms = classrooms.filter(
    (classroom) =>
      classroom.roomNumber
        ?.toLowerCase()
        .includes(search.toLowerCase()) ||
      classroom.building
        ?.toLowerCase()
        .includes(search.toLowerCase()) ||
      classroom.cameraId
        ?.toLowerCase()
        .includes(search.toLowerCase())
  );

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Classrooms
          </h1>

          <p className="text-gray-500 mt-1">
            Manage Classrooms
          </p>
        </div>

        <button
          onClick={() => {
            setSelectedClassroom(null);
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl shadow"
        >
          <Plus size={20} />
          Add Classroom
        </button>
      </div>

      <div className="relative w-80 mb-6">
        <Search
          className="absolute left-3 top-3 text-gray-400"
          size={18}
        />

        <input
          type="text"
          placeholder="Search classroom..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border rounded-xl py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="overflow-hidden rounded-2xl shadow bg-white">
        <table className="w-full">
          <thead className="bg-blue-600 text-white">
            <tr>
              <th className="text-left px-6 py-4">
                Room Number
              </th>

              <th className="text-left px-6 py-4">
                Building
              </th>

              <th className="text-left px-6 py-4">
                Floor
              </th>

              <th className="text-left px-6 py-4">
                Camera ID
              </th>

              <th className="text-center px-6 py-4">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {filteredClassrooms.map((classroom) => (
              <tr
                key={classroom.id}
                className="border-b hover:bg-gray-50"
              >
                <td className="px-6 py-4">
                  {classroom.roomNumber}
                </td>

                <td className="px-6 py-4">
                  {classroom.building}
                </td>

                <td className="px-6 py-4">
                  {classroom.floor}
                </td>

                <td className="px-6 py-4">
                  {classroom.cameraId}
                </td>

                <td className="px-6 py-4">
                  <div className="flex justify-center gap-4">
                    <button
                      onClick={() => {
                        setSelectedClassroom(classroom);
                        setIsModalOpen(true);
                      }}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <Pencil size={18} />
                    </button>

                    <button
                      onClick={() =>
                        handleDeleteClassroom(classroom.id)
                      }
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {filteredClassrooms.length === 0 && (
              <tr>
                <td
                  colSpan="5"
                  className="text-center py-6 text-gray-500"
                >
                  No classrooms found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ClassroomFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setSelectedClassroom(null);
          setIsModalOpen(false);
        }}
        onSave={handleSaveClassroom}
        classroom={selectedClassroom}
      />
    </div>
  );
}