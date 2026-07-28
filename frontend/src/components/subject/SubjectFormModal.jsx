import { useState, useEffect } from "react";

export default function SubjectFormModal({
  isOpen,
  onClose,
  onSave,
  subject,
}) {
  const [formData, setFormData] = useState({
    subjectCode: "",
    subjectName: "",
    department: "",
    semester: "",
  });

  useEffect(() => {
    if (subject) {
      setFormData({
        subjectCode: subject.subjectCode || "",
        subjectName: subject.subjectName || "",
        department: subject.department || "",
        semester: subject.semester || "",
      });
    } else {
      setFormData({
        subjectCode: "",
        subjectName: "",
        department: "",
        semester: "",
      });
    }
  }, [subject, isOpen]);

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
      subjectCode: formData.subjectCode.trim(),
      subjectName: formData.subjectName.trim(),
      department: formData.department.trim(),
      semester: Number(formData.semester),
    });
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6">

        <h2 className="text-2xl font-bold mb-6">
          {subject ? "Edit Subject" : "Add Subject"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="block mb-1 font-medium">
              Subject Code
            </label>

            <input
              type="text"
              name="subjectCode"
              value={formData.subjectCode}
              onChange={handleChange}
              className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">
              Subject Name
            </label>

            <input
              type="text"
              name="subjectName"
              value={formData.subjectName}
              onChange={handleChange}
              className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none"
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
              {subject ? "Update" : "Save"}
            </button>

          </div>

        </form>

      </div>
    </div>
  );
}