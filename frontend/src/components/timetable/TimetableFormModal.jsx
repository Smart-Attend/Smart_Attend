import { useEffect, useState } from "react";
import { X, AlertCircle, AlertTriangle } from "lucide-react";

import { getAllTeachers } from "../../services/teacherService";
import { getAllSubjects } from "../../services/subjectService";
import { getAllSections } from "../../services/sectionService";
import { getAllClassrooms } from "../../services/classroomService";
import { getAllAssignments } from "../../services/assignmentService";

const DAYS_OF_WEEK = [
    { value: "MONDAY", label: "Monday" },
    { value: "TUESDAY", label: "Tuesday" },
    { value: "WEDNESDAY", label: "Wednesday" },
    { value: "THURSDAY", label: "Thursday" },
    { value: "FRIDAY", label: "Friday" },
    { value: "SATURDAY", label: "Saturday" },
    { value: "SUNDAY", label: "Sunday" },
];

export default function TimetableFormModal({
    isOpen,
    onClose,
    onSave,
    timetable,
}) {
    const [teachers, setTeachers] = useState([]);
    const [allSubjects, setAllSubjects] = useState([]);
    const [allSections, setAllSections] = useState([]);
    const [allClassrooms, setAllClassrooms] = useState([]);
    const [allAssignments, setAllAssignments] = useState([]);

    const [formData, setFormData] = useState({
        teacherId: "",
        subjectCode: "",
        sectionId: "",
        classroomId: "",
        dayOfWeek: "MONDAY",
        startTime: "09:00",
        endTime: "10:00",
    });

    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (isOpen) {
            loadAllMetadata();
            setErrorMessage("");
        }
    }, [isOpen]);

    useEffect(() => {
        if (timetable) {
            setFormData({
                teacherId: timetable.teacherId || "",
                subjectCode: timetable.subjectCode || "",
                sectionId: timetable.sectionId || "",
                classroomId: timetable.classroomId || "",
                dayOfWeek: timetable.dayOfWeek || "MONDAY",
                startTime: timetable.startTime || "09:00",
                endTime: timetable.endTime || "10:00",
            });
        } else {
            setFormData({
                teacherId: "",
                subjectCode: "",
                sectionId: "",
                classroomId: "",
                dayOfWeek: "MONDAY",
                startTime: "09:00",
                endTime: "10:00",
            });
        }
        setErrorMessage("");
    }, [timetable, isOpen]);

    const loadAllMetadata = async () => {
        try {
            const [tData, sData, secData, cData, aData] = await Promise.all([
                getAllTeachers(),
                getAllSubjects(),
                getAllSections(),
                getAllClassrooms(),
                getAllAssignments(),
            ]);
            setTeachers(Array.isArray(tData) ? tData : []);
            setAllSubjects(Array.isArray(sData) ? sData : []);
            setAllSections(Array.isArray(secData) ? secData : []);
            setAllClassrooms(Array.isArray(cData) ? cData : []);
            setAllAssignments(Array.isArray(aData) ? aData : []);
        } catch (err) {
            console.error("Error loading timetable form metadata:", err);
        }
    };

    // 1. Get assignments for the currently selected teacher
    const selectedTeacherObj = teachers.find(
        (t) => t.teacherId === formData.teacherId || t.id === formData.teacherId
    );

    const teacherAssignments = formData.teacherId
        ? allAssignments.filter(
              (a) =>
                  a.teacherId === formData.teacherId ||
                  (selectedTeacherObj &&
                      (a.teacherId === selectedTeacherObj.id ||
                          a.teacherId === selectedTeacherObj.teacherId))
          )
        : [];

    // 2. Filter subjects assigned to this teacher
    const assignedSubjectCodes = [
        ...new Set(teacherAssignments.map((a) => a.subjectCode)),
    ];

    const availableSubjects = allSubjects.filter((s) =>
        assignedSubjectCodes.includes(s.subjectCode)
    );

    // 3. Filter sections assigned to this teacher for the selected subject
    const matchingSubjectAssignments = formData.subjectCode
        ? teacherAssignments.filter((a) => a.subjectCode === formData.subjectCode)
        : [];

    const assignedSectionIds = matchingSubjectAssignments.flatMap(
        (a) => a.sectionIds || []
    );

    const availableSections = allSections.filter(
        (sec) =>
            assignedSectionIds.includes(sec.id) ||
            assignedSectionIds.includes(sec.section)
    );

    // Handle Teacher Selection Change
    const handleTeacherChange = (teacherId) => {
        const matchingTeacher = teachers.find(
            (t) => t.teacherId === teacherId || t.id === teacherId
        );
        const tAssignments = teacherId
            ? allAssignments.filter(
                  (a) =>
                      a.teacherId === teacherId ||
                      (matchingTeacher &&
                          (a.teacherId === matchingTeacher.id ||
                              a.teacherId === matchingTeacher.teacherId))
              )
            : [];

        const assignedCodes = [...new Set(tAssignments.map((a) => a.subjectCode))];

        // If current subject is not in new teacher's assigned subjects, clear it
        const keepSubject = assignedCodes.includes(formData.subjectCode)
            ? formData.subjectCode
            : "";

        setFormData((prev) => ({
            ...prev,
            teacherId,
            subjectCode: keepSubject,
            sectionId: keepSubject ? prev.sectionId : "",
        }));
        setErrorMessage("");
    };

    // Handle Subject Selection Change
    const handleSubjectChange = (subjectCode) => {
        const matchingSubjAssigns = teacherAssignments.filter(
            (a) => a.subjectCode === subjectCode
        );
        const allowedSections = matchingSubjAssigns.flatMap(
            (a) => a.sectionIds || []
        );

        // If current section is not in new subject's assigned sections, clear it
        const keepSection =
            allowedSections.includes(formData.sectionId) ||
            allSections.some(
                (sec) =>
                    sec.section === formData.sectionId &&
                    allowedSections.includes(sec.id)
            )
                ? formData.sectionId
                : "";

        setFormData((prev) => ({
            ...prev,
            subjectCode,
            sectionId: keepSection,
        }));
        setErrorMessage("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMessage("");

        if (!formData.teacherId) {
            setErrorMessage("Please select a teacher.");
            return;
        }
        if (!formData.subjectCode) {
            setErrorMessage("Please select an assigned subject.");
            return;
        }
        if (!formData.sectionId) {
            setErrorMessage("Please select an assigned section.");
            return;
        }
        if (!formData.classroomId) {
            setErrorMessage("Please select a classroom / room number.");
            return;
        }
        if (!formData.dayOfWeek) {
            setErrorMessage("Please select a day of the week.");
            return;
        }
        if (!formData.startTime || !formData.endTime) {
            setErrorMessage("Both start time and end time are required.");
            return;
        }
        if (formData.startTime >= formData.endTime) {
            setErrorMessage("Start time must be strictly before end time.");
            return;
        }

        try {
            setIsSubmitting(true);
            await onSave(formData);
        } catch (error) {
            const msg =
                error.response?.data?.message ||
                error.response?.data?.error ||
                error.message ||
                "Failed to save timetable entry.";
            setErrorMessage(msg);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen) return null;

    const teacherHasNoAssignments =
        formData.teacherId && teacherAssignments.length === 0;
    const subjectHasNoSections =
        formData.subjectCode && availableSections.length === 0;

    return (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-center items-center p-4">
            <div className="bg-white rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                {/* Header */}
                <div className="flex justify-between items-center px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
                    <div>
                        <h2 className="text-2xl font-bold">
                            {timetable ? "Edit Timetable Entry" : "Add Timetable Entry"}
                        </h2>
                        <p className="text-blue-100 text-sm mt-0.5">
                            Class schedule details
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-white/80 hover:text-white p-2 rounded-xl hover:bg-white/10 transition"
                    >
                        <X size={22} />
                    </button>
                </div>

                {/* Form Body */}
                <form onSubmit={handleSubmit} className="p-8 space-y-5">
                    {/* Error Banner */}
                    {errorMessage && (
                        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3 text-red-700 text-sm">
                            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                            <div className="flex-1 font-medium">{errorMessage}</div>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* 1. Teacher Selector */}
                        <div className="space-y-1.5">
                            <label className="text-sm font-semibold text-gray-700">
                                Teacher <span className="text-red-500">*</span>
                            </label>
                            <select
                                value={formData.teacherId}
                                onChange={(e) => handleTeacherChange(e.target.value)}
                                className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                required
                            >
                                <option value="">Select Teacher</option>
                                {teachers.map((t) => (
                                    <option key={t.id} value={t.teacherId}>
                                        {t.name ? `${t.name} (${t.teacherId})` : t.teacherId}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* 2. Assigned Subject Selector */}
                        <div className="space-y-1.5">
                            <label className="text-sm font-semibold text-gray-700">
                                Assigned Subject <span className="text-red-500">*</span>
                            </label>
                            <select
                                value={formData.subjectCode}
                                onChange={(e) => handleSubjectChange(e.target.value)}
                                disabled={!formData.teacherId || availableSubjects.length === 0}
                                className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white disabled:bg-gray-100 disabled:text-gray-400"
                                required
                            >
                                {!formData.teacherId ? (
                                    <option value="">Select Teacher first</option>
                                ) : availableSubjects.length === 0 ? (
                                    <option value="">No subjects assigned</option>
                                ) : (
                                    <>
                                        <option value="">Select Assigned Subject</option>
                                        {availableSubjects.map((s) => (
                                            <option key={s.id} value={s.subjectCode}>
                                                {s.subjectCode} - {s.subjectName}
                                            </option>
                                        ))}
                                    </>
                                )}
                            </select>
                        </div>
                    </div>

                    {/* Notice if Teacher has no assignments */}
                    {teacherHasNoAssignments && (
                        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-2 text-amber-800 text-xs font-medium">
                            <AlertTriangle size={16} className="text-amber-600 flex-shrink-0" />
                            <span>
                                This teacher has no subjects assigned yet. Please assign subjects and sections in <strong>Teacher Assignments</strong>.
                            </span>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* 3. Assigned Section Selector */}
                        <div className="space-y-1.5">
                            <label className="text-sm font-semibold text-gray-700">
                                Assigned Section <span className="text-red-500">*</span>
                            </label>
                            <select
                                value={formData.sectionId}
                                onChange={(e) =>
                                    setFormData({ ...formData, sectionId: e.target.value })
                                }
                                disabled={!formData.subjectCode || availableSections.length === 0}
                                className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white disabled:bg-gray-100 disabled:text-gray-400"
                                required
                            >
                                {!formData.teacherId ? (
                                    <option value="">Select Teacher first</option>
                                ) : !formData.subjectCode ? (
                                    <option value="">Select Subject first</option>
                                ) : availableSections.length === 0 ? (
                                    <option value="">No sections assigned</option>
                                ) : (
                                    <>
                                        <option value="">Select Assigned Section</option>
                                        {availableSections.map((s) => (
                                            <option key={s.id} value={s.section}>
                                                {s.department ? `${s.department} - ` : ""}Sem {s.semester} - Section {s.section}
                                            </option>
                                        ))}
                                    </>
                                )}
                            </select>
                        </div>

                        {/* 4. Classroom / Room Number */}
                        <div className="space-y-1.5">
                            <label className="text-sm font-semibold text-gray-700">
                                Classroom / Room <span className="text-red-500">*</span>
                            </label>
                            <select
                                value={formData.classroomId}
                                onChange={(e) =>
                                    setFormData({ ...formData, classroomId: e.target.value })
                                }
                                className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                required
                            >
                                <option value="">Select Room</option>
                                {allClassrooms.map((c) => (
                                    <option key={c.id} value={c.roomNumber}>
                                        Room {c.roomNumber} {c.building ? `(${c.building})` : ""}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Notice if Subject has no sections */}
                    {subjectHasNoSections && (
                        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-2 text-amber-800 text-xs font-medium">
                            <AlertTriangle size={16} className="text-amber-600 flex-shrink-0" />
                            <span>
                                No sections are assigned to this teacher for subject {formData.subjectCode}. Please update the assignment.
                            </span>
                        </div>
                    )}

                    {/* Day of Week */}
                    <div className="space-y-1.5">
                        <label className="text-sm font-semibold text-gray-700">
                            Day of the Week <span className="text-red-500">*</span>
                        </label>
                        <select
                            value={formData.dayOfWeek}
                            onChange={(e) =>
                                setFormData({ ...formData, dayOfWeek: e.target.value })
                            }
                            className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                            required
                        >
                            {DAYS_OF_WEEK.map((d) => (
                                <option key={d.value} value={d.value}>
                                    {d.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Time Range */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-sm font-semibold text-gray-700">
                                Start Time <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="time"
                                value={formData.startTime}
                                onChange={(e) =>
                                    setFormData({ ...formData, startTime: e.target.value })
                                }
                                className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                required
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-sm font-semibold text-gray-700">
                                End Time <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="time"
                                value={formData.endTime}
                                onChange={(e) =>
                                    setFormData({ ...formData, endTime: e.target.value })
                                }
                                className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                required
                            />
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="flex justify-end items-center gap-3 pt-4 border-t border-gray-100">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting}
                            className="px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting || teacherHasNoAssignments || subjectHasNoSections}
                            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 transition"
                        >
                            {isSubmitting ? "Saving..." : timetable ? "Update Entry" : "Save Entry"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}