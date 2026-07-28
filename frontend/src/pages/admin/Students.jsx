import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";

import StudentFormModal from "../../components/student/StudentFormModal";

import {
  getAllStudents,
  addStudent,
  updateStudent,
  deleteStudent,
  permanentDeleteStudent,
  getDeletedStudents,
  restoreStudent,
  registerFace,
} from "../../services/studentService";

export default function Students() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [registeringId, setRegisteringId] = useState(null);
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
        alert("Student added successfully!");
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
            `Soft Delete Student?

        The student will be hidden.

        Face images and embeddings will be preserved.

        Continue?`
          )
        )
      return;

    try {
      await deleteStudent(id);
      alert("Student deleted successfully!");
      await fetchStudents();
    } catch (error) {
      alert(error.response?.data?.message || "Delete failed");
    }
  };
  const handlePermanentDelete = async (student) => {

      if (
            !window.confirm(
              `This will permanently delete

        Student Record
        Dataset Images
        Embeddings

        Continue?`
            )
          )
            return;

          try {

            await permanentDeleteStudent(student.id);

            alert("Student Permanently Deleted");

            await fetchStudents();

          } catch (error) {

            alert(error.response?.data || "Permanent Delete Failed");

          }

        };

    const handleRestore = async (student) => {

    if (!window.confirm(`Restore ${student.name}?`))
      return;

    try {

      await restoreStudent(student.id);

      alert("Student Restored");

      await fetchStudents();

    } catch (error) {

      alert(error.response?.data || "Restore Failed");

    }

};

  const handleRegisterFace = async (student) => {

    if (
      !window.confirm(
        `Register face for ${student.name}?`
      )
    )
      return;

    try {

      setRegisteringId(student.id);

      const message = await registerFace(student.id);

    
      await fetchStudents();

      alert(message);

    } catch (error) {

      alert(
        error.response?.data?.message ||
        error.response?.data ||
        "Registration failed"
      );

    } finally {

      setRegisteringId(null);

    }

  };

  const filteredStudents = students.filter(
    (student) =>
      student.usn?.toLowerCase().includes(search.toLowerCase()) ||
      student.name?.toLowerCase().includes(search.toLowerCase()) ||
      student.department?.toLowerCase().includes(search.toLowerCase()) ||
      student.section?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8">

      <div className="flex justify-between items-center mb-8">

        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Students
          </h1>

          <p className="text-gray-500 mt-1">
            Manage Students
          </p>
        </div>

        {!showDeleted && ( 
          <button
          onClick={() => {
            setSelectedStudent(null);
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl shadow"
        >
          <Plus size={20} />
          Add Student
        </button>)}

      </div>

      <div className="relative w-80 mb-6">

        <Search
          className="absolute left-3 top-3 text-gray-400"
          size={18}
        />

        <input
          type="text"
          placeholder="Search student..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border rounded-xl py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        

      </div>
      <div className="flex gap-2 mb-4">

          <button
            onClick={() => setShowDeleted(false)}
            className={`px-4 py-2 rounded ${
              !showDeleted
                ? "bg-blue-600 text-white"
                : "bg-gray-200"
            }`}
          >
            Active Students
          </button>

          <button
            onClick={() => setShowDeleted(true)}
            className={`px-4 py-2 rounded ${
              showDeleted
                ? "bg-blue-600 text-white"
                : "bg-gray-200"
            }`}
          >
            Deleted Students
          </button>

        </div>

      <div className="overflow-hidden rounded-2xl shadow bg-white">

        <table className="w-full">

          <thead className="bg-blue-600 text-white">

            <tr>
              <th className="text-left px-6 py-4">USN</th>
              <th className="text-left px-6 py-4">Name</th>
              <th className="text-left px-6 py-4">Department</th>
              <th className="text-left px-6 py-4">Semester</th>
              <th className="text-left px-6 py-4">Section</th>
              <th className="text-left px-6 py-4">Registered</th>
              <th className="text-center px-6 py-4">Actions</th>
            </tr>

          </thead>

          <tbody>

            {filteredStudents.map((student) => (

              <tr
                key={student.id}
                className="border-b hover:bg-gray-50"
              >

                <td className="px-6 py-4">{student.usn}</td>

                <td className="px-6 py-4">{student.name}</td>

                <td className="px-6 py-4">{student.department}</td>

                <td className="px-6 py-4">{student.semester}</td>

                <td className="px-6 py-4">{student.section}</td>

                <td className="px-6 py-4">
                  {student.registered ? "Yes" : "No"}
                </td>

                <td className="px-6 py-4">

                  <div className="flex justify-center gap-2">

                        {showDeleted ? (
                          <>
                            <button
                              onClick={() => handleRestore(student)}
                              className="text-green-600 hover:text-green-800 font-bold"
                              title="Restore"
                            >
                              ♻️
                            </button>

                            <button
                              onClick={() => handlePermanentDelete(student)}
                              className="text-red-700 hover:text-red-900 font-bold"
                              title="Permanent Delete"
                            >
                              ❌
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => {
                                setSelectedStudent(student);
                                setIsModalOpen(true);
                              }}
                              className="text-blue-600 hover:text-blue-800"
                            >
                              <Pencil size={18} />
                            </button>

                            <button
                              onClick={() => handleRegisterFace(student)}
                              disabled={
                                student.registered ||
                                registeringId === student.id
                              }
                              className={`px-3 py-1 rounded text-white text-sm ${
                                student.registered
                                  ? "bg-green-600 cursor-not-allowed"
                                  : registeringId === student.id
                                  ? "bg-gray-500"
                                  : "bg-indigo-600 hover:bg-indigo-700"
                              }`}
                            >
                              {student.registered
                                ? "Registered"
                                : registeringId === student.id
                                ? "Registering..."
                                : "Register Face"}
                            </button>

                            <button
                              onClick={() => handleDeleteStudent(student.id)}
                              className="text-red-600 hover:text-red-800"
                            >
                              <Trash2 size={18} />
                            </button>

                            <button
                              onClick={() => handlePermanentDelete(student)}
                              className="text-red-700 hover:text-red-900 font-bold"
                            >
                              ❌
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
                  colSpan="7"
                  className="text-center py-6 text-gray-500"
                >
                  No students found.
                </td>
              </tr>
            )}

          </tbody>

        </table>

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

    </div>
  );
}