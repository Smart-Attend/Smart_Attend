import { useEffect, useState } from "react";

import { getAllTeachers } from "../../services/teacherService";
import { getAllSubjects } from "../../services/subjectService";
import { getAllSections } from "../../services/sectionService";
import { getAllClassrooms } from "../../services/classroomService";

export default function TimetableFormModal({
    isOpen,
    onClose,
    onSave,
    timetable
}) {

    const [teachers, setTeachers] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [sections, setSections] = useState([]);
    const [classrooms, setClassrooms] = useState([]);

    const [formData, setFormData] = useState({
        teacherId: "",
        subjectCode: "",
        sectionId: "",
        classroomId: "",
        dayOfWeek: "MONDAY",
        startTime: "",
        endTime: ""
    });

    useEffect(() => {

        loadData();

    }, []);

    useEffect(() => {

        if (timetable) {

            setFormData(timetable);

        } else {

            setFormData({
                teacherId: "",
                subjectCode: "",
                sectionId: "",
                classroomId: "",
                dayOfWeek: "MONDAY",
                startTime: "",
                endTime: ""
            });

        }

    }, [timetable]);

    const loadData = async () => {

        setTeachers(await getAllTeachers());

        setSubjects(await getAllSubjects());

        setSections(await getAllSections());

        setClassrooms(await getAllClassrooms());

    };

    if (!isOpen) return null;

    return (

        <div className="fixed inset-0 bg-black/40 flex justify-center items-center">

            <div className="bg-white rounded-2xl w-full max-w-xl p-6">

                <h2 className="text-2xl font-bold mb-6">
                    {timetable ? "Edit Timetable" : "Add Timetable"}
                </h2>

                <form
                    onSubmit={(e)=>{
                        e.preventDefault();
                        onSave(formData);
                    }}
                    className="space-y-4"
                >

                    <select
                        value={formData.teacherId}
                        onChange={(e)=>setFormData({...formData,teacherId:e.target.value})}
                        className="w-full border p-3 rounded-xl"
                    >
                        <option value="">Select Teacher</option>

                        {teachers.map(t=>(
                            <option key={t.id} value={t.teacherId}>
                                {t.teacherId} - {t.name}
                            </option>
                        ))}

                    </select>

                    <select
                        value={formData.subjectCode}
                        onChange={(e)=>setFormData({...formData,subjectCode:e.target.value})}
                        className="w-full border p-3 rounded-xl"
                    >
                        <option value="">Select Subject</option>

                        {subjects.map(s=>(
                            <option key={s.id} value={s.subjectCode}>
                                {s.subjectCode} - {s.subjectName}
                            </option>
                        ))}

                    </select>

                    <select
                        value={formData.sectionId}
                        onChange={(e)=>setFormData({...formData,sectionId:e.target.value})}
                        className="w-full border p-3 rounded-xl"
                    >
                        <option value="">Select Section</option>

                        {sections.map((s) => (
                            <option key={s.id} value={s.section}>
                                {s.department} - Sem {s.semester} - Section {s.section}
                            </option>
                        ))}

                    </select>

                    <select
                        value={formData.classroomId}
                        onChange={(e)=>setFormData({...formData,classroomId:e.target.value})}
                        className="w-full border p-3 rounded-xl"
                    >
                        <option value="">Select Classroom</option>

                        {classrooms.map((c) => (
                            <option key={c.id} value={c.roomNumber}>
                                Room {c.roomNumber} - {c.building}
                            </option>
                        ))}
                    </select>

                    <select
                        value={formData.dayOfWeek}
                        onChange={(e)=>setFormData({...formData,dayOfWeek:e.target.value})}
                        className="w-full border p-3 rounded-xl"
                    >
                        <option>MONDAY</option>
                        <option>TUESDAY</option>
                        <option>WEDNESDAY</option>
                        <option>THURSDAY</option>
                        <option>FRIDAY</option>
                        <option>SATURDAY</option>
                    </select>

                    <input
                        type="time"
                        value={formData.startTime}
                        onChange={(e)=>setFormData({...formData,startTime:e.target.value})}
                        className="w-full border p-3 rounded-xl"
                    />

                    <input
                        type="time"
                        value={formData.endTime}
                        onChange={(e)=>setFormData({...formData,endTime:e.target.value})}
                        className="w-full border p-3 rounded-xl"
                    />

                    <div className="flex justify-end gap-3">

                        <button
                            type="button"
                            onClick={onClose}
                            className="px-5 py-2 border rounded-xl"
                        >
                            Cancel
                        </button>

                        <button
                            className="px-5 py-2 bg-blue-600 text-white rounded-xl"
                        >
                            Save
                        </button>

                    </div>

                </form>

            </div>

        </div>

    );

}