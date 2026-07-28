import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import {
    getAttendanceReport,
    getSession
} from "../../services/attendanceService";

export default function AttendanceReport() {

    const { sessionId } = useParams();

    const [session, setSession] = useState(null);
    const [report, setReport] = useState([]);

    useEffect(() => {

        loadSession();
        loadReport();

    }, []);

    const loadSession = async () => {

        try {

            const data = await getSession(sessionId);

            setSession(data);

        } catch (err) {

            console.error(err);

        }

    };

    const loadReport = async () => {

        try {

            const data = await getAttendanceReport(sessionId);

            setReport(data);

        } catch (err) {

            console.error(err);

        }

    };

    const totalStudents = report.length;

    const presentStudents =
        report.filter(student => student.status === "Present").length;

    const absentStudents =
        totalStudents - presentStudents;

    return (

        <div className="min-h-screen bg-slate-100">

            <div className="max-w-6xl mx-auto p-8">

                <h1 className="text-4xl font-bold">
                    Attendance Report
                </h1>

                {session && (

                    <div className="mt-6 bg-white rounded-xl shadow p-6">

                        <p><b>Subject:</b> {session.subjectCode}</p>

                        <p><b>Teacher:</b> {session.teacherId}</p>

                        <p><b>Section:</b> {session.sectionIds?.join(", ")}</p>

                        <p><b>Room:</b> {session.classroomId}</p>

                        <p><b>Date:</b> {session.date}</p>

                    </div>

                )}

                <div className="mt-6 bg-white rounded-xl shadow p-6">

                    <div className="grid grid-cols-3 gap-6 text-center">

                        <div>

                            <h2 className="text-xl font-semibold">
                                Total
                            </h2>

                            <p className="text-3xl mt-2">
                                {totalStudents}
                            </p>

                        </div>

                        <div>

                            <h2 className="text-xl font-semibold text-green-600">
                                Present
                            </h2>

                            <p className="text-3xl mt-2">
                                {presentStudents}
                            </p>

                        </div>

                        <div>

                            <h2 className="text-xl font-semibold text-red-600">
                                Absent
                            </h2>

                            <p className="text-3xl mt-2">
                                {absentStudents}
                            </p>

                        </div>

                    </div>

                </div>

                <div className="mt-8 bg-white rounded-xl shadow p-6">

                    <table className="w-full">

                        <thead>

                            <tr className="border-b">

                                <th className="text-left py-3">
                                    USN
                                </th>

                                <th className="text-left py-3">
                                    Name
                                </th>

                                <th className="text-left py-3">
                                    Status
                                </th>

                            </tr>

                        </thead>

                        <tbody>

                            {report.map(student => (

                                <tr
                                    key={student.usn}
                                    className="border-b"
                                >

                                    <td className="py-3">
                                        {student.usn}
                                    </td>

                                    <td>
                                        {student.name}
                                    </td>

                                    <td
                                        className={
                                            student.status === "Present"
                                                ? "text-green-600 font-semibold"
                                                : "text-red-600 font-semibold"
                                        }
                                    >
                                        {student.status}
                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            </div>

        </div>

    );

}