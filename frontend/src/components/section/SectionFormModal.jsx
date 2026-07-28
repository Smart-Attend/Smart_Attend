import { useState, useEffect } from "react";

export default function SectionFormModal({
  isOpen,
  onClose,
  onSave,
  section,
}) {
  const [formData, setFormData] = useState({
    department: "",
    semester: "",
    section: "",
  });

  useEffect(() => {
    if (section) {
      setFormData({
        department: section.department || "",
        semester: section.semester || "",
        section: section.section || "",
      });
    } else {
      setFormData({
        department: "",
        semester: "",
        section: "",
      });
    }
  }, [section, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    onSave({
      department: formData.department.trim(),
      semester: Number(formData.semester),
      section: formData.section.trim().toUpperCase(),
    });
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">

      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6">

        <h2 className="text-2xl font-bold mb-6">
          {section ? "Edit Section" : "Add Section"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">

          <div>

            <label className="block mb-1 font-medium">
              Department
            </label>

            <input
              type="text"
              name="department"
              value={formData.department}
              onChange={handleChange}
              className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />

          </div>

          <div>

            <label className="block mb-1 font-medium">
              Semester
            </label>

            <input
              type="number"
              min="1"
              max="8"
              name="semester"
              value={formData.semester}
              onChange={handleChange}
              className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />

          </div>

          <div>

            <label className="block mb-1 font-medium">
              Section
            </label>

            <input
              type="text"
              name="section"
              value={formData.section}
              onChange={handleChange}
              className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />

          </div>

          <div className="flex justify-end gap-3 pt-4">

            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl border hover:bg-gray-100"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700"
            >
              {section ? "Update" : "Save"}
            </button>

          </div>

        </form>

      </div>

    </div>
  );
}