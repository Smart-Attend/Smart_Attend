import { useState, useEffect } from "react";
import { getAllSubjects } from "../../services/subjectService";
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
  subjectCodes: [],
});
  const [allSubjects, setAllSubjects] = useState([]);
const [subjects, setSubjects] = useState([]);
  const [showSubjects, setShowSubjects] = useState(false);
  useEffect(() => {
    if (section) {
      setFormData({
  department: section.department || "",
  semester: section.semester || "",
  section: section.section || "",
  subjectCodes: section.subjectCodes || [],
});
    } else {
      setFormData({
  department: "",
  semester: "",
  section: "",
  subjectCodes: [],
});
    }
  }, [section, isOpen]);
  useEffect(() => {
  if (isOpen && allSubjects.length === 0) {
    fetchSubjects();
  }
}, [isOpen]);

useEffect(() => {
  const filtered = allSubjects.filter(
    (subject) =>
      subject.semester === Number(formData.semester) &&
      subject.department === formData.department
  );

  setSubjects(filtered);
}, [allSubjects, formData.semester, formData.department]);
const fetchSubjects = async () => {
  try {
    const data = await getAllSubjects();
setAllSubjects(Array.isArray(data) ? data : []);

  } catch (error) {
    console.error(error);
  }
};
useEffect(() => {
  if (!isOpen || subjects.length === 0) return;

  setFormData((prev) => ({
    ...prev,
    subjectCodes: prev.subjectCodes.filter((code) =>
      subjects.some((subject) => subject.subjectCode === code)
    ),
  }));
}, [subjects]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.subjectCodes.length === 0) {
  alert("Please select at least one subject.");
  return;
}

   onSave({
  department: formData.department.trim(),
  semester: Number(formData.semester),
  section: formData.section.trim().toUpperCase(),
  subjectCodes: formData.subjectCodes,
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
          
  <div className="relative">
  <label className="block mb-1 font-medium">
    Subjects
  </label>

  <button
    type="button"
    onClick={() => setShowSubjects(!showSubjects)}
    className="w-full border rounded-xl p-3 text-left bg-white focus:ring-2 focus:ring-blue-500 outline-none"
  >
    {formData.subjectCodes.length > 0
      ? `${formData.subjectCodes.length} subject(s) selected`
      : "Select subjects"}
  </button>

  {showSubjects && (
    <div className="absolute z-10 w-full mt-2 bg-white border rounded-xl shadow-lg max-h-48 overflow-y-auto">

      {subjects.length === 0 ? (
        <div className="p-3 text-gray-500">
          No subjects available for this semester.
        </div>
      ) : (
        subjects.map((subject) => {
          const isSelected = formData.subjectCodes.includes(
            subject.subjectCode
          );

          return (
            <label
              key={subject.id}
              className="flex items-center gap-3 p-3 hover:bg-gray-50 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => {
                  setFormData((prev) => ({
                    ...prev,
                    subjectCodes: isSelected
                      ? prev.subjectCodes.filter(
                          (code) => code !== subject.subjectCode
                        )
                      : [
                          ...prev.subjectCodes,
                          subject.subjectCode,
                        ],
                  }));
                }}
                className="w-4 h-4"
              />

              <span>
                {subject.subjectCode} - {subject.subjectName}
              </span>
            </label>
          );
        })
      )}

    </div>
  )}

  <p className="text-sm text-gray-500 mt-1">
    Click to select multiple subjects.
  </p>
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