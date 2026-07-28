import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";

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
      setTeachers(data);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredTeachers = teachers.filter(
    (teacher) =>
      teacher.name?.toLowerCase().includes(search.toLowerCase()) ||
      teacher.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8">

      {/* Header */}
      <div className="flex justify-between items-center mb-8">

        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Teachers
          </h1>

          <p className="text-gray-500 mt-1">
            Manage all teachers in Smart Attend
          </p>
        </div>

        <button
  onClick={() => {
  setSelectedTeacher(null);
  setIsModalOpen(true);
}}
  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl shadow"
>
  <Plus size={20} />
  Add Teacher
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
          placeholder="Search teacher..."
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

              <th className="text-left px-6 py-4">Teacher ID</th>

              <th className="text-left px-6 py-4">Name</th>

              <th className="text-left px-6 py-4">Email</th>

              <th className="text-left px-6 py-4">Department</th>

              <th className="text-left px-6 py-4">Role</th>

              <th className="text-center px-6 py-4">Actions</th>

            </tr>

          </thead>

          <tbody>

            {filteredTeachers.map((teacher) => (

              <tr
                key={teacher.id}
                className="border-b hover:bg-gray-50"
              >

                <td className="px-6 py-4">{teacher.teacherId}</td>

                <td className="px-6 py-4 font-medium">
                  {teacher.name}
                </td>

                <td className="px-6 py-4">{teacher.email}</td>

                <td className="px-6 py-4">{teacher.department}</td>

                <td className="px-6 py-4">{teacher.role}</td>

                <td className="px-6 py-4">

                  <div className="flex justify-center gap-4">

                    <button
                        onClick={() => {
                          setSelectedTeacher(teacher);
                          setIsModalOpen(true);
                        }}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <Pencil size={18} />
                      </button>

                    <button
                      onClick={() => handleDeleteTeacher(teacher.id)}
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

      <TeacherFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleAddTeacher}
        teacher={null}
      />

    </div>
  );
}