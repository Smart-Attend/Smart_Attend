
import { useState, useEffect } from "react";
import { X, Users, Mail, Building, ShieldCheck, Key, Check } from "lucide-react";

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
    department: "",
    role: "TEACHER",
  });

  useEffect(() => {
    if (teacher) {
      setFormData({
        teacherId: teacher.teacherId || "",
        name: teacher.name || "",
        email: teacher.email || "",
        department: teacher.department || "",
        role: teacher.role || "TEACHER",
      });
    } else {
      setFormData({
        teacherId: "",
        name: "",
        email: "",
        department: "",
        role: "TEACHER",
      });
    }
  }, [teacher, isOpen]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.teacherId || !formData.name || !formData.email) {
      alert("Please fill in Teacher ID, Name, and Email.");
      return;
    }

    onSave({
      teacherId: formData.teacherId.trim(),
      name: formData.name.trim(),
      email: formData.email.trim(),
      department: formData.department.trim().toUpperCase(),
      role: formData.role,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex justify-center items-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200/90 text-left">
        {/* Header */}
        <div className="flex justify-between items-center px-8 py-6 border-b border-slate-100 bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Users size={22} />
              {teacher ? "Edit Faculty Member" : "Register New Faculty"}
            </h2>
            <p className="text-blue-100 text-xs mt-0.5">
              {teacher ? "Update faculty profile and assigned department" : "Create new faculty profile with auto-generated credentials"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-2 rounded-xl hover:bg-white/10 transition"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 tracking-wide uppercase mb-1.5">
              Teacher ID <span className="text-rose-500">*</span>
            </label>
            <input
              name="teacherId"
              placeholder="e.g. TCH101 or 1BM21CS001"
              value={formData.teacherId}
              onChange={handleChange}
              className="w-full border border-slate-300 rounded-2xl p-3.5 text-sm font-semibold focus:ring-2 focus:ring-blue-500 outline-none uppercase"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 tracking-wide uppercase mb-1.5">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              name="name"
              placeholder="e.g. Dr. Jane Doe"
              value={formData.name}
              onChange={handleChange}
              className="w-full border border-slate-300 rounded-2xl p-3.5 text-sm font-semibold focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 tracking-wide uppercase mb-1.5">
              Email Address <span className="text-rose-500">*</span>
            </label>
            <input
              name="email"
              type="email"
              placeholder="e.g. jdoe@college.edu"
              value={formData.email}
              onChange={handleChange}
              className="w-full border border-slate-300 rounded-2xl p-3.5 text-sm font-semibold focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 tracking-wide uppercase mb-1.5">
                Department
              </label>
              <input
                name="department"
                placeholder="e.g. CSE, ISE"
                value={formData.department}
                onChange={handleChange}
                className="w-full border border-slate-300 rounded-2xl p-3.5 text-sm font-semibold focus:ring-2 focus:ring-blue-500 outline-none uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 tracking-wide uppercase mb-1.5">
                Academic Role
              </label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full border border-slate-300 rounded-2xl p-3.5 text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none bg-white"
              >
                <option value="TEACHER">Teacher</option>
                <option value="HOD">HOD</option>
              </select>
            </div>
          </div>

          {/* Automatic password banner */}
          {!teacher && (
            <div className="bg-blue-50 border border-blue-200/80 rounded-2xl p-3.5 flex items-start gap-2.5 text-blue-800 text-xs font-medium">
              <Key size={16} className="text-blue-600 flex-shrink-0 mt-0.5" />
              <p>
                A secure temporary password will be generated automatically. The teacher can sign in and change it from their portal.
              </p>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs transition"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-lg shadow-blue-600/20 transition cursor-pointer"
            >
              <Check size={14} strokeWidth={3} />
              {teacher ? "Update Profile" : "Register Faculty"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

