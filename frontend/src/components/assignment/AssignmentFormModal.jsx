import { useEffect, useState } from "react";

import { getAllTeachers } from "../../services/teacherService";
import { getAllSubjects } from "../../services/subjectService";
import { getAllSections } from "../../services/sectionService";

export default function AssignmentFormModal({
isOpen,
onClose,
onSave,
assignment,
}) {
const [teachers, setTeachers] = useState([]);
const [subjects, setSubjects] = useState([]);
const [sections, setSections] = useState([]);

const [formData, setFormData] = useState({
teacherId: "",
subjectCode: "",
sectionIds: [],
});

const [loading, setLoading] = useState(false);
const [showSections, setShowSections] = useState(false);
// Load teachers, subjects and sections
useEffect(() => {
if (!isOpen) return;


const fetchData = async () => {
  try {
    setLoading(true);

    const [teacherData, subjectData, sectionData] =
      await Promise.all([
        getAllTeachers(),
        getAllSubjects(),
        getAllSections(),
      ]);

    setTeachers(
      Array.isArray(teacherData) ? teacherData : []
    );

    setSubjects(
      Array.isArray(subjectData) ? subjectData : []
    );

    setSections(
      Array.isArray(sectionData) ? sectionData : []
    );
  } catch (error) {
    console.error("Failed to load assignment data:", error);
  } finally {
    setLoading(false);
  }
};

fetchData();


}, [isOpen]);

// Set form data when editing

useEffect(() => {
  

  if (assignment) {
    setFormData({
      teacherId: assignment.teacherId || "",
      subjectCode: assignment.subjectCode || "",
      sectionIds: assignment.sectionIds || [],
    });
  } else {
    setFormData({
      teacherId: "",
      subjectCode: "",
      sectionIds: [],
    });
  }

  setShowSections(false);
}, [assignment, isOpen]);





const handleChange = (e) => {
  const { name, value } = e.target;

  setFormData((prev) => ({
    ...prev,
    [name]: value,
  }));
};

const filteredSections = sections.filter((section) => {
  if (!formData.subjectCode) return true;
  if (Array.isArray(section.subjectCodes) && section.subjectCodes.length > 0) {
    if (section.subjectCodes.includes(formData.subjectCode)) return true;
  }
  const selectedSub = subjects.find((s) => s.subjectCode === formData.subjectCode);
  if (selectedSub) {
    const subDepts = Array.isArray(selectedSub.departments) && selectedSub.departments.length > 0
      ? selectedSub.departments
      : (typeof selectedSub.department === "string" ? selectedSub.department.split(",").map((d) => d.trim()).filter(Boolean) : []);
    const matchesDept = subDepts.length === 0 || subDepts.some((d) => d.toLowerCase() === section.department?.toLowerCase());
    const matchesSem = !selectedSub.semester || Number(selectedSub.semester) === Number(section.semester);
    if (matchesDept && matchesSem) return true;
  }
  if (!section.subjectCodes || section.subjectCodes.length === 0) {
    return true;
  }
  return false;
});

if (!isOpen) return null;

const handleSubmit = (e) => {
e.preventDefault();

if (!formData.teacherId) {
  alert("Please select a teacher.");
  return;
}

if (!formData.subjectCode) {
  alert("Please select a subject.");
  return;
}

if (formData.sectionIds.length === 0) {
  alert("Please select at least one section.");
  return;
}

onSave({
  teacherId: formData.teacherId,
  subjectCode: formData.subjectCode,
  sectionIds: formData.sectionIds,
});
};

return ( <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">

  <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6">

    <h2 className="text-2xl font-bold mb-6">
      {assignment
        ? "Edit Assignment"
        : "Add Assignment"}
    </h2>

    {loading ? (
      <div className="text-center py-8 text-gray-500">
        Loading...
      </div>
    ) : (
      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >

        {/* Teacher */}

        <div>
          <label className="block mb-1 font-medium">
            Teacher
          </label>

          <select
            name="teacherId"
            value={formData.teacherId}
            onChange={handleChange}
            className="w-full border rounded-xl p-3 bg-white focus:ring-2 focus:ring-blue-500 outline-none"
            required
          >
            <option value="">
              Select Teacher
            </option>

            {teachers.map((teacher) => {
              const teacherVal = teacher.teacherId || teacher.id;
              return (
                <option
                  key={teacher.id || teacher.teacherId}
                  value={teacherVal}
                >
                  {teacher.name
                    ? `${teacher.name} (${teacher.teacherId || teacher.id})`
                    : (teacher.teacherId || teacher.id)}
                </option>
              );
            })}
          </select>
        </div>

        {/* Subject */}

        <div>
          <label className="block mb-1 font-medium">
            Subject
          </label>

          <select
            name="subjectCode"
            value={formData.subjectCode}
            onChange={handleChange}
            className="w-full border rounded-xl p-3 bg-white focus:ring-2 focus:ring-blue-500 outline-none"
            required
          >
            <option value="">
              Select Subject
            </option>

           {subjects.map((subject) => (
              <option
                key={subject.id}
                value={subject.subjectCode}
              >
                {subject.subjectCode}
                {subject.subjectName
                  ? ` - ${subject.subjectName}`
                  : ""}
              </option>
            ))}
          </select>
        </div>

        {/* Sections */}

        <div>
          <label className="block mb-1 font-medium">
            Sections
          </label>

          <div className="relative">
  <button
    type="button"
    onClick={() => setShowSections(!showSections)}
    className="w-full border rounded-xl p-3 text-left bg-white"
  >
    {formData.sectionIds.length > 0
      ? `${formData.sectionIds.length} section(s) selected`
      : "Select sections"}
  </button>

  {showSections && (
    <div className="absolute z-10 w-full mt-2 bg-white border rounded-xl shadow-lg max-h-48 overflow-y-auto">
      {filteredSections.length === 0 ? (
        <div className="p-3 text-gray-500">
          No sections available for this subject.
        </div>
      ) : (
        filteredSections.map((section) => {
          const isSelected = formData.sectionIds.includes(section.id);

          return (
            <label
              key={section.id}
              className="flex items-center gap-3 p-3 hover:bg-gray-50 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => {
                  setFormData((prev) => ({
                    ...prev,
                    sectionIds: isSelected
                      ? prev.sectionIds.filter(
                          (id) => id !== section.id
                        )
                      : [...prev.sectionIds, section.id],
                  }));
                }}
                className="w-4 h-4"
              />

              <span>
                {section.department} - Semester {section.semester} - Section {section.section}
              </span>
            </label>
          );
        })
      )}
    </div>
  )}
</div>

          

          {formData.sectionIds.length > 0 && (
            <p className="text-sm text-blue-600 mt-2">
              {formData.sectionIds.length} section
              {formData.sectionIds.length > 1
                ? "s"
                : ""}{" "}
              selected
            </p>
          )}
        </div>

        {/* Buttons */}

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
    )}

  </div>

</div>


);
}
