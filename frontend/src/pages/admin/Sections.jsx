import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";

import SectionFormModal from "../../components/section/SectionFormModal";

import {
  getAllSections,
  addSection,
  updateSection,
  deleteSection,
} from "../../services/sectionService";

export default function Sections() {
  const [sections, setSections] = useState([]);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSection, setSelectedSection] = useState(null);

  useEffect(() => {
    fetchSections();
  }, []);

  const fetchSections = async () => {
    try {
      const data = await getAllSections();
      setSections(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveSection = async (section) => {
    try {

      if (selectedSection) {

        await updateSection(selectedSection.id, section);

        alert("Section updated successfully!");

      } else {

        await addSection(section);

        alert("Section added successfully!");
      }

      fetchSections();

      setSelectedSection(null);

      setIsModalOpen(false);

    } catch (error) {

      alert(error.response?.data?.message || "Operation failed");

    }
  };

  const handleDeleteSection = async (id) => {

    if (!window.confirm("Delete this section?")) return;

    try {

      await deleteSection(id);

      alert("Section deleted successfully!");

      fetchSections();

    } catch (error) {

      alert(error.response?.data?.message || "Delete failed");

    }
  };

  const filteredSections = sections.filter(
    (section) =>
      section.department
        ?.toLowerCase()
        .includes(search.toLowerCase()) ||

      section.section
        ?.toLowerCase()
        .includes(search.toLowerCase())
  );

  return (
    <div className="p-8">

      <div className="flex justify-between items-center mb-8">

        <div>

          <h1 className="text-3xl font-bold text-gray-800">
            Sections
          </h1>

          <p className="text-gray-500 mt-1">
            Manage Sections
          </p>

        </div>

        <button
          onClick={() => {
            setSelectedSection(null);
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl shadow"
        >
          <Plus size={20} />
          Add Section
        </button>

      </div>

      <div className="relative w-80 mb-6">

        <Search
          className="absolute left-3 top-3 text-gray-400"
          size={18}
        />

        <input
          type="text"
          placeholder="Search section..."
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
                Department
              </th>

              <th className="text-left px-6 py-4">
                Semester
              </th>

              <th className="text-left px-6 py-4">
                Section
              </th>

              <th className="text-center px-6 py-4">
                Actions
              </th>

            </tr>

          </thead>

          <tbody>

            {filteredSections.map((section) => (

              <tr
                key={section.id}
                className="border-b hover:bg-gray-50"
              >

                <td className="px-6 py-4">
                  {section.department}
                </td>

                <td className="px-6 py-4">
                  {section.semester}
                </td>

                <td className="px-6 py-4 font-medium">
                  {section.section}
                </td>

                <td className="px-6 py-4">

                  <div className="flex justify-center gap-4">

                    <button
                      onClick={() => {
                        setSelectedSection(section);
                        setIsModalOpen(true);
                      }}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <Pencil size={18} />
                    </button>

                    <button
                      onClick={() =>
                        handleDeleteSection(section.id)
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

      <SectionFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setSelectedSection(null);
          setIsModalOpen(false);
        }}
        onSave={handleSaveSection}
        section={selectedSection}
      />

    </div>
  );
}