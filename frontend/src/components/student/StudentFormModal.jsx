import { useState, useEffect } from "react";
import { X, GraduationCap, Check, ShieldCheck } from "lucide-react";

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
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex justify-center items-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200/90 text-left">
        {/* Header */}
        <div className="flex justify-between items-center px-8 py-6 border-b border-slate-100 bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <GraduationCap size={22} />
              {student ? "Edit Student Profile" : "Register New Student"}
            </h2>
            <p className="text-blue-100 text-xs mt-0.5">
              Configure student details for facial recognition enrollment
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 tracking-wide uppercase mb-1.5">
                USN <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="usn"
                placeholder="e.g. 1BM23CS167"
                value={formData.usn}
                onChange={handleChange}
                className="w-full border border-slate-300 rounded-2xl p-3.5 text-sm font-mono font-bold focus:ring-2 focus:ring-blue-500 outline-none uppercase"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 tracking-wide uppercase mb-1.5">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                placeholder="e.g. Rahul Sharma"
                value={formData.name}
                onChange={handleChange}
                className="w-full border border-slate-300 rounded-2xl p-3.5 text-sm font-semibold focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 tracking-wide uppercase mb-1.5">
              Department <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="department"
              placeholder="e.g. CSE, ISE, AIML"
              value={formData.department}
              onChange={handleChange}
              className="w-full border border-slate-300 rounded-2xl p-3.5 text-sm font-semibold focus:ring-2 focus:ring-blue-500 outline-none uppercase"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 tracking-wide uppercase mb-1.5">
                Semester <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                max="8"
                name="semester"
                placeholder="e.g. 4"
                value={formData.semester}
                onChange={handleChange}
                className="w-full border border-slate-300 rounded-2xl p-3.5 text-sm font-semibold focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 tracking-wide uppercase mb-1.5">
                Section <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="section"
                placeholder="e.g. A, B, C"
                value={formData.section}
                onChange={handleChange}
                className="w-full border border-slate-300 rounded-2xl p-3.5 text-sm font-semibold focus:ring-2 focus:ring-blue-500 outline-none uppercase"
                required
              />
            </div>
          </div>

          {student && (
            <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-3.5">
              <input
                type="checkbox"
                id="registeredCheck"
                name="registered"
                checked={formData.registered}
                onChange={handleChange}
                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
              />
              <label htmlFor="registeredCheck" className="text-xs font-bold text-slate-700 cursor-pointer">
                Face Embeddings Registered
              </label>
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
              {student ? "Update Student" : "Save Student"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}