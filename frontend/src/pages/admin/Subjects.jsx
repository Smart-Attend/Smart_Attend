import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";

import SubjectFormModal from "../../components/subject/SubjectFormModal";

import {
  getAllSubjects,
  addSubject,
  updateSubject,
  deleteSubject,
} from "../../services/subjectService";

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

  const filteredSubjects = subjects.filter(
    (subject) =>
      subject.subjectCode
        ?.toLowerCase()
        .includes(search.toLowerCase()) ||
      subject.subjectName
        ?.toLowerCase()
        .includes(search.toLowerCase()) ||
      subject.department
        ?.toLowerCase()
        .includes(search.toLowerCase())
  );

  return (
    <div className="p-8">

      {/* Header */}

      <div className="flex justify-between items-center mb-8">

        <div>

          <h1 className="text-3xl font-bold text-gray-800">
            Subjects
          </h1>

          <p className="text-gray-500 mt-1">
            Manage all subjects
          </p>

        </div>

        <button
          onClick={() => {
            setSelectedSubject(null);
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl shadow"
        >
          <Plus size={20} />
          Add Subject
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
          placeholder="Search subject..."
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
                Subject Code
              </th>

              <th className="text-left px-6 py-4">
                Subject Name
              </th>

              <th className="text-left px-6 py-4">
                Department
              </th>

              <th className="text-left px-6 py-4">
                Semester
              </th>

              <th className="text-center px-6 py-4">
                Actions
              </th>

            </tr>

          </thead>

          <tbody>

            {filteredSubjects.map((subject) => (

              <tr
                key={subject.id}
                className="border-b hover:bg-gray-50"
              >

                <td className="px-6 py-4">
                  {subject.subjectCode}
                </td>

                <td className="px-6 py-4 font-medium">
                  {subject.subjectName}
                </td>

                <td className="px-6 py-4">
                  {subject.department}
                </td>

                <td className="px-6 py-4">
                  {subject.semester}
                </td>

                <td className="px-6 py-4">

                  <div className="flex justify-center gap-4">

                    <button
                      onClick={() => {
                        setSelectedSubject(subject);
                        setIsModalOpen(true);
                      }}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <Pencil size={18} />
                    </button>

                    <button
                      onClick={() =>
                        handleDeleteSubject(subject.id)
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