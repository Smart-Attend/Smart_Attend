import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";

import TimetableFormModal from "../../components/timetable/TimetableFormModal";

import {
  getAllTimetables,
  addTimetable,
  updateTimetable,
  deleteTimetable,
} from "../../services/timetableService";

export default function Timetable() {

  const [timetables, setTimetables] = useState([]);
  const [search, setSearch] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTimetable, setSelectedTimetable] = useState(null);

  useEffect(() => {
    fetchTimetables();
  }, []);

  const fetchTimetables = async () => {
    try {

      const data = await getAllTimetables();

      setTimetables(data);

    } catch (err) {

      console.error(err);

    }
  };

  const handleSaveTimetable = async (timetable) => {

    try {

      if (selectedTimetable) {

        await updateTimetable(
          selectedTimetable.id,
          timetable
        );

        alert("Timetable updated successfully!");

      } else {

        await addTimetable(timetable);

        alert("Timetable added successfully!");

      }

      fetchTimetables();

      setSelectedTimetable(null);

      setIsModalOpen(false);

    } catch (error) {

      alert(
        error.response?.data?.message ||
        "Operation failed"
      );

    }

  };

  const handleDeleteTimetable = async (id) => {

    const confirmDelete = window.confirm(
      "Delete this timetable?"
    );

    if (!confirmDelete) return;

    try {

      await deleteTimetable(id);

      alert("Deleted successfully!");

      fetchTimetables();

    } catch (error) {

      alert(
        error.response?.data?.message ||
        "Delete failed"
      );

    }

  };

  const filteredTimetable = timetables.filter((t) =>

    t.teacherId
      ?.toLowerCase()
      .includes(search.toLowerCase())

    ||

    t.subjectCode
      ?.toLowerCase()
      .includes(search.toLowerCase())

    ||

    t.dayOfWeek
      ?.toLowerCase()
      .includes(search.toLowerCase())

  );

  return (

    <div className="p-8">

      {/* Header */}

      <div className="flex justify-between items-center mb-8">

        <div>

          <h1 className="text-3xl font-bold text-gray-800">
            Timetable
          </h1>

          <p className="text-gray-500 mt-1">
            Manage Weekly Timetable
          </p>

        </div>

        <button
          onClick={() => {

            setSelectedTimetable(null);

            setIsModalOpen(true);

          }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl shadow"
        >

          <Plus size={20} />

          Add Timetable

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
          placeholder="Search timetable..."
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

              <th className="px-6 py-4 text-left">
                Teacher
              </th>

              <th className="px-6 py-4 text-left">
                Subject
              </th>

              <th className="px-6 py-4 text-left">
                Section
              </th>

              <th className="px-6 py-4 text-left">
                Classroom
              </th>

              <th className="px-6 py-4 text-left">
                Day
              </th>

              <th className="px-6 py-4 text-left">
                Start
              </th>

              <th className="px-6 py-4 text-left">
                End
              </th>

              <th className="px-6 py-4 text-center">
                Actions
              </th>

            </tr>

          </thead>

          <tbody>

            {filteredTimetable.map((timetable) => (

              <tr
                key={timetable.id}
                className="border-b hover:bg-gray-50"
              >

                <td className="px-6 py-4">
                  {timetable.teacherId}
                </td>

                <td className="px-6 py-4">
                  {timetable.subjectCode}
                </td>

                <td className="px-6 py-4">
                  {timetable.sectionId}
                </td>

                <td className="px-6 py-4">
                  {timetable.classroomId}
                </td>

                <td className="px-6 py-4">
                  {timetable.dayOfWeek}
                </td>

                <td className="px-6 py-4">
                  {timetable.startTime}
                </td>

                <td className="px-6 py-4">
                  {timetable.endTime}
                </td>

                <td className="px-6 py-4">

                  <div className="flex justify-center gap-4">

                    <button
                      onClick={() => {

                        setSelectedTimetable(
                          timetable
                        );

                        setIsModalOpen(true);

                      }}
                      className="text-blue-600 hover:text-blue-800"
                    >

                      <Pencil size={18} />

                    </button>

                    <button
                      onClick={() =>
                        handleDeleteTimetable(
                          timetable.id
                        )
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