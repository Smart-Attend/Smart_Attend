import { useState, useEffect } from "react";
import { X, Building, Plus, Check } from "lucide-react";
import { getAllSections } from "../../services/sectionService";
import { getAllTeachers } from "../../services/teacherService";

const DEFAULT_DEPARTMENTS = [
  "CSE",
  "ISE",
  "AIML",
  "ECE",
  "EEE",
  "MECH",
  "CIVIL",
  "AIDS",
];

export default function SubjectFormModal({
  isOpen,
  onClose,
  onSave,
  subject,
}) {
  const [availableDepartments, setAvailableDepartments] = useState(DEFAULT_DEPARTMENTS);
  const [customDeptInput, setCustomDeptInput] = useState("");

  const [formData, setFormData] = useState({
    subjectCode: "",
    subjectName: "",
    departments: [],
    semester: "",
  });

  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      loadDepartments();
      setError("");
    }
  }, [isOpen]);

  useEffect(() => {
    if (subject) {
      // Parse existing departments from subject.departments or subject.department string
      let depts = [];
      if (Array.isArray(subject.departments) && subject.departments.length > 0) {
        depts = subject.departments;
      } else if (typeof subject.department === "string" && subject.department.trim()) {
        depts = subject.department.split(",").map((d) => d.trim()).filter(Boolean);
      }

      setFormData({
        subjectCode: subject.subjectCode || "",
        subjectName: subject.subjectName || "",
        departments: depts,
        semester: subject.semester || "",
      });
    } else {
      setFormData({
        subjectCode: "",
        subjectName: "",
        departments: [],
        semester: "",
      });
    }
    setError("");
    setCustomDeptInput("");
  }, [subject, isOpen]);

  const loadDepartments = async () => {
    try {
      const [sectionsData, teachersData] = await Promise.all([
        getAllSections(),
        getAllTeachers(),
      ]);

      const deptSet = new Set(DEFAULT_DEPARTMENTS);

      if (Array.isArray(sectionsData)) {
        sectionsData.forEach((s) => {
          if (s.department && s.department.trim()) {
            deptSet.add(s.department.trim().toUpperCase());
          }
        });
      }

      if (Array.isArray(teachersData)) {
        teachersData.forEach((t) => {
          if (t.department && t.department.trim()) {
            deptSet.add(t.department.trim().toUpperCase());
          }
        });
      }

      setAvailableDepartments(Array.from(deptSet).sort());
    } catch (err) {
      console.error("Error loading departments:", err);
    }
  };

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError("");
  };

  const toggleDepartment = (dept) => {
    setFormData((prev) => {
      const exists = prev.departments.includes(dept);
      const updated = exists
        ? prev.departments.filter((d) => d !== dept)
        : [...prev.departments, dept];
      return { ...prev, departments: updated };
    });
    setError("");
  };

  const handleAddCustomDept = (e) => {
    e.preventDefault();
    const cleanDept = customDeptInput.trim().toUpperCase();
    if (!cleanDept) return;

    if (!availableDepartments.includes(cleanDept)) {
      setAvailableDepartments((prev) => [...prev, cleanDept].sort());
    }

    if (!formData.departments.includes(cleanDept)) {
      setFormData((prev) => ({
        ...prev,
        departments: [...prev.departments, cleanDept],
      }));
    }

    setCustomDeptInput("");
  };

  const handleSelectAll = () => {
    setFormData((prev) => ({
      ...prev,
      departments: [...availableDepartments],
    }));
  };

  const handleClearAll = () => {
    setFormData((prev) => ({
      ...prev,
      departments: [],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (formData.departments.length === 0) {
      setError("Please select at least one department for this subject.");
      return;
    }

    onSave({
      subjectCode: formData.subjectCode.trim().toUpperCase(),
      subjectName: formData.subjectName.trim(),
      departments: formData.departments,
      department: formData.departments.join(", "),
      semester: Number(formData.semester),
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex justify-between items-center px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-t-3xl">
          <div>
            <h2 className="text-2xl font-bold">
              {subject ? "Edit Subject" : "Add Subject"}
            </h2>
            <p className="text-blue-100 text-xs mt-0.5">
              Configure subject details and select applicable departments
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-2 rounded-xl hover:bg-white/10 transition"
          >
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs font-semibold">
              ⚠️ {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1.5 text-sm font-semibold text-gray-700">
                Subject Code <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="subjectCode"
                placeholder="e.g. 21CS42"
                value={formData.subjectCode}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none uppercase font-bold"
                required
              />
            </div>

            <div>
              <label className="block mb-1.5 text-sm font-semibold text-gray-700">
                Semester <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                max="8"
                name="semester"
                placeholder="e.g. 4"
                value={formData.semester}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none font-semibold"
                required
              />
            </div>
          </div>

          <div>
            <label className="block mb-1.5 text-sm font-semibold text-gray-700">
              Subject Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="subjectName"
              placeholder="e.g. Database Management Systems"
              value={formData.subjectName}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none font-medium"
              required
            />
          </div>

          {/* Multi-Department Selection */}
          <div className="pt-2">
            <div className="flex justify-between items-center mb-2.5">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                <Building size={16} className="text-blue-600" />
                Departments (Multi-Select) <span className="text-red-500">*</span>
              </label>

              <div className="flex gap-2 text-xs">
                <button
                  type="button"
                  onClick={handleSelectAll}
                  className="text-blue-600 hover:text-blue-800 font-semibold"
                >
                  Select All
                </button>
                <span className="text-gray-300">•</span>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="text-gray-500 hover:text-gray-700 font-semibold"
                >
                  Clear
                </button>
              </div>
            </div>

            {/* Department Badges / Checkboxes */}
            <div className="border border-gray-200 rounded-2xl p-4 bg-slate-50/50 space-y-3">
              <div className="flex flex-wrap gap-2">
                {availableDepartments.map((dept) => {
                  const isSelected = formData.departments.includes(dept);
                  return (
                    <button
                      key={dept}
                      type="button"
                      onClick={() => toggleDepartment(dept)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition border ${
                        isSelected
                          ? "bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-500/20"
                          : "bg-white text-slate-700 border-gray-300 hover:border-blue-400 hover:bg-blue-50/30"
                      }`}
                    >
                      {isSelected && <Check size={13} strokeWidth={3} />}
                      {dept}
                    </button>
                  );
                })}
              </div>

              {/* Add Custom Department Input */}
              <div className="flex gap-2 pt-2 border-t border-gray-200">
                <input
                  type="text"
                  placeholder="Add custom dept (e.g. CYBER, AI&DS)..."
                  value={customDeptInput}
                  onChange={(e) => setCustomDeptInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleAddCustomDept(e);
                    }
                  }}
                  className="flex-1 text-xs border border-gray-300 rounded-xl px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase font-semibold"
                />
                <button
                  type="button"
                  onClick={handleAddCustomDept}
                  className="inline-flex items-center gap-1 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold px-3 py-2 rounded-xl transition"
                >
                  <Plus size={14} />
                  Add
                </button>
              </div>
            </div>

            {/* Selection Summary */}
            <div className="mt-2 text-xs font-medium text-slate-500 flex items-center justify-between">
              <span>
                Selected:{" "}
                {formData.departments.length > 0 ? (
                  <strong className="text-blue-700 font-bold">
                    {formData.departments.join(", ")}
                  </strong>
                ) : (
                  <span className="text-amber-600 italic">None selected yet</span>
                )}
              </span>
              <span className="font-bold text-slate-700">
                {formData.departments.length} department(s)
              </span>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50 transition text-sm"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-lg shadow-blue-500/25 transition text-sm"
            >
              {subject ? "Update Subject" : "Save Subject"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}