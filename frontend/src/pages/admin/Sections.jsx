import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, School } from "lucide-react";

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
    <div className="space-y-6 max-w-7xl mx-auto text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <School className="w-8 h-8 text-blue-600" />
            Class Sections
          </h1>
          <p className="text-slate-500 text-sm mt-1 font-medium">
            Manage academic batches, sections, and assigned subject curricula
          </p>
        </div>

        <button
          onClick={() => {
            setSelectedSection(null);
            setIsModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-sm px-6 py-3.5 rounded-2xl shadow-lg shadow-blue-500/25 transition duration-200 cursor-pointer"
        >
          <Plus size={18} />
          Add Section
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
            placeholder="Search by section, department, subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
          />
        </div>

        <div className="text-xs font-bold text-slate-500">
          Showing <span className="text-slate-900 font-extrabold">{filteredSections.length}</span> of {sections.length} class sections
        </div>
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