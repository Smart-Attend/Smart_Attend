import { useState, useEffect } from "react";

export default function AssignmentFormModal({
  isOpen,
  onClose,
  onSave,
  assignment,
}) {
  const [formData, setFormData] = useState({
    teacherId: "",
    subjectCode: "",
    sectionIds: "",
    classroomIds: "",
  });

  useEffect(() => {
    if (assignment) {
      setFormData({
        teacherId: assignment.teacherId || "",
        subjectCode: assignment.subjectCode || "",
        sectionIds: assignment.sectionIds
          ? assignment.sectionIds.join(", ")
          : "",
        classroomIds: assignment.classroomIds
          ? assignment.classroomIds.join(", ")
          : "",
      });
    } else {
      setFormData({
        teacherId: "",
        subjectCode: "",
        sectionIds: "",
        classroomIds: "",
      });
    }
  }, [assignment, isOpen]);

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
      teacherId: formData.teacherId.trim(),
      subjectCode: formData.subjectCode.trim(),
      sectionIds: formData.sectionIds
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s !== ""),
      classroomIds: formData.classroomIds
        .split(",")
        .map((c) => c.trim())
        .filter((c) => c !== ""),
    });
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6">

        <h2 className="text-2xl font-bold mb-6">
          {assignment ? "Edit Assignment" : "Add Assignment"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="block mb-1 font-medium">
              Teacher ID
            </label>

            <input
              type="text"
              name="teacherId"
              value={formData.teacherId}
              onChange={handleChange}
              className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>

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
              Section IDs
            </label>

            <input
              type="text"
              name="sectionIds"
              placeholder="A, B, C"
              value={formData.sectionIds}
              onChange={handleChange}
              className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />

            <p className="text-sm text-gray-500 mt-1">
              Enter multiple sections separated by commas.
            </p>
          </div>

          <div>
            <label className="block mb-1 font-medium">
              Classroom IDs
            </label>

            <input
              type="text"
              name="classroomIds"
              placeholder="C101, C102"
              value={formData.classroomIds}
              onChange={handleChange}
              className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />

            <p className="text-sm text-gray-500 mt-1">
              Enter multiple classrooms separated by commas.
            </p>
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
              {assignment ? "Update" : "Save"}
            </button>

          </div>

        </form>

      </div>
    </div>
  );
}