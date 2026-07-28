import { useEffect, useState } from "react";
import {
    useNavigate,
    useParams
} from "react-router-dom";
import {
    getSession,
    getAttendanceBySession,
    stopAttendance
} from "../../services/attendanceService";

export default function StartAttendance() {

    const { sessionId } = useParams();
    const [session, setSession] = useState(null);
    const [attendance, setAttendance] = useState([]);
    const navigate = useNavigate();
    useEffect(() => {

            loadSession();
            loadAttendance();

            const interval = setInterval(() => {

                loadAttendance();

            }, 2000);

            return () => clearInterval(interval);

        }, [sessionId]);

        const loadSession = async () => {

            try {

                const data = await getSession(sessionId);

                setSession(data);

            } catch (err) {

                console.error(err);

            }

        };
        const loadAttendance = async () => {

            try {

                const data = await getAttendanceBySession(sessionId);

                setAttendance(data);

            } catch (err) {

                console.error(err);

            }

        };

        const handleEndAttendance = async () => {

            try {

                await stopAttendance(sessionId);

                alert("Attendance session ended successfully.");

                navigate(`/teacher/attendance-report/${sessionId}`);

            } catch (err) {

                console.error(err);

                alert("Unable to stop attendance.");

            }

        };

    return (

        <div className="min-h-screen bg-slate-100">

            <div className="max-w-6xl mx-auto p-8">

                <h1 className="text-4xl font-bold">
                    Attendance Running
                </h1>

                {session && (

                        <div className="mt-6 bg-white rounded-xl shadow p-6">

                            <p><b>Subject:</b> {session.subjectCode}</p>

                            <p><b>Teacher:</b> {session.teacherId}</p>

                            <p><b>Section:</b> {session.sectionIds?.join(", ")}</p>

                            <p><b>Room:</b> {session.classroomId}</p>

                            <p><b>Started:</b> {session.startTime}</p>

                        </div>

                        )}

                <div className="mt-10 bg-white rounded-2xl shadow p-8">

                    <h2 className="text-2xl font-semibold">
                        Present Students
                    </h2>

                    <p className="mt-4 font-semibold">
                        Present : {attendance.length}
                    </p>

                    {attendance.length === 0 ? (

                    <p className="mt-4 text-gray-500">
                        No students recognized yet.
                    </p>

                ) : (

                    <div className="mt-4 space-y-3">

                        {attendance.map((student) => (

                            <div
                                key={student.id}
                                className="flex justify-between border-b pb-2"
                            >

                                <span>{student.usn}</span>

                                <span className="text-green-600 font-semibold">
                                    Present
                                </span>

                            </div>

                        ))}

                    </div>

                )}

                </div>

                <button
                    onClick={handleEndAttendance}
                    className="mt-8 bg-red-600 text-white px-6 py-3 rounded-xl hover:bg-red-700"
                >
                    End Attendance
                </button>

            </div>

        </div>

    );

}