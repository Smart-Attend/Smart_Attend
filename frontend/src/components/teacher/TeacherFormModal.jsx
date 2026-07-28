import { useState, useEffect } from "react";

export default function TeacherFormModal({
  isOpen,
  onClose,
  onSave,
  teacher,
}) {
  const [formData, setFormData] = useState({
    teacherId: "",
    name: "",
    email: "",
    password: "",
    department: "",
    role: "TEACHER",
  });

  useEffect(() => {
    if (teacher) {
      setFormData({
        teacherId: teacher.teacherId || "",
        name: teacher.name || "",
        email: teacher.email || "",
        password: teacher.password || "",
        department: teacher.department || "",
        role: teacher.role || "TEACHER",
      });
    } else {
      setFormData({
        teacherId: "",
        name: "",
        email: "",
        password: "",
        department: "",
        role: "TEACHER",
      });
    }
  }, [teacher]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = () => {
    onSave(formData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">

      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-8">

        <h2 className="text-2xl font-bold mb-6">
          {teacher ? "Edit Teacher" : "Add Teacher"}
        </h2>

        <div className="space-y-4">

          <input
            name="teacherId"
            placeholder="Teacher ID"
            value={formData.teacherId}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
          />

          <input
            name="name"
            placeholder="Name"
            value={formData.name}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
          />

          <input
            name="email"
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
          />

          <input
            name="password"
            type="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
          />

          <input
            name="department"
            placeholder="Department"
            value={formData.department}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
          />

          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
          >
            <option value="TEACHER">Teacher</option>
            <option value="HOD">HOD</option>
            <option value="ADMIN">Admin</option>
          </select>

        </div>

        <div className="flex justify-end gap-3 mt-8">

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-gray-200 hover:bg-gray-300"
          >
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            className="px-5 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
          >
            Save
          </button>

        </div>

      </div>

    </div>
  );
}