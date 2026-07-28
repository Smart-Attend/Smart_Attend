import { useState, useEffect } from "react";

export default function StudentFormModal({
  isOpen,
  onClose,
  onSave,
  student,
}) {
  const [formData, setFormData] = useState({
    usn: "",
    name: "",
    department: "",
    semester: "",
    section: "",
    registered: false,
  });

  useEffect(() => {
    if (student) {
      setFormData({
        usn: student.usn || "",
        name: student.name || "",
        department: student.department || "",
        semester: student.semester || "",
        section: student.section || "",
        registered: student.registered || false,
      });
    } else {
      setFormData({
        usn: "",
        name: "",
        department: "",
        semester: "",
        section: "",
        registered: false,
      });
    }
  }, [student, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    onSave({
      usn: formData.usn.trim().toUpperCase(),
      name: formData.name.trim(),
      department: formData.department.trim().toUpperCase(),
      semester: Number(formData.semester),
      section: formData.section.trim().toUpperCase(),
      registered: formData.registered,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">

      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6">

        <h2 className="text-2xl font-bold mb-6">
          {student ? "Edit Student" : "Add Student"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="block mb-1 font-medium">
              USN
            </label>

            <input
              type="text"
              name="usn"
              value={formData.usn}
              onChange={handleChange}
              className="w-full border rounded-xl p-3"
              required
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">
              Name
            </label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full border rounded-xl p-3"
              required
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">
              Department
            </label>

            <input
              type="text"
              name="department"
              value={formData.department}
              onChange={handleChange}
              className="w-full border rounded-xl p-3"
              required
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">
              Semester
            </label>

            <input
              type="number"
              name="semester"
              value={formData.semester}
              onChange={handleChange}
              className="w-full border rounded-xl p-3"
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
              className="w-full border rounded-xl p-3"
              required
            />
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              name="registered"
              checked={formData.registered}
              onChange={handleChange}
            />

            <label className="font-medium">
              Face Registered
            </label>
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
              {student ? "Update" : "Save"}
            </button>

          </div>

        </form>

      </div>

    </div>
  );
}