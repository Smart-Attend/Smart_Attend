import { useEffect, useState } from "react";
import { getTodayTimetable } from "../../services/timetableService";
import { startAttendance } from "../../services/attendanceService";
import { useNavigate } from "react-router-dom";

export default function TeacherDashboard() {

  const [classes, setClasses] = useState([]);
  const [teacher, setTeacher] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {

    const loggedTeacher = JSON.parse(
      localStorage.getItem("teacher")
    );

    if (!loggedTeacher) {
      window.location.href = "/teacher/login";
      return;
    }

    setTeacher(loggedTeacher);

    loadTimetable(loggedTeacher.teacherId);

  }, []);

 const loadTimetable = async (teacherId) => {

    try {

        const data = await getTodayTimetable(teacherId);

        setClasses(data);

    } catch (err) {

        console.error(err);

        alert("Unable to load today's timetable.");

    }

};

const handleStartAttendance = async (timetableId) => {

    try {

        const session = await startAttendance(timetableId);

        navigate(`/teacher/attendance/${session.id}`);

    } catch (error) {

        if (error.response) {
            alert(error.response.data.message);
        } else {
            alert("Unable to start attendance.");
        }

    }

};

  

  return (

    <div className="min-h-screen bg-slate-100">

      <div className="max-w-6xl mx-auto p-8">

        <div className="flex justify-between items-center mb-8">

          <div>

            <h1 className="text-4xl font-bold">
              Welcome, {teacher?.name} 👋
            </h1>

            <p className="text-gray-500 mt-2">
              Today's Classes
            </p>

          </div>

          <button
            onClick={() => {

              localStorage.removeItem("teacher");

              window.location.href = "/teacher/login";

            }}
            className="bg-red-600 text-white px-5 py-3 rounded-xl hover:bg-red-700"
          >
            Logout
          </button>

        </div>

        {classes.length === 0 ? (

          <div className="bg-white rounded-2xl p-8 text-center shadow">

            <h2 className="text-2xl font-semibold">
              No Classes Today 🎉
            </h2>

          </div>

        ) : (

          <div className="grid md:grid-cols-2 gap-6">

            {classes.map((item) => (

              <div
                key={item.id}
                className="bg-white rounded-2xl shadow p-6"
              >

                <h2 className="text-2xl font-bold text-blue-700">

                  {item.subjectCode}

                </h2>

                <p className="mt-4">

                  <b>Section:</b> {item.sectionId}

                </p>

                <p>

                  <b>Room:</b> {item.classroomId}

                </p>

                <p>

                  <b>Time:</b> {item.startTime} - {item.endTime}

                </p>

                <button
                      onClick={() => handleStartAttendance(item.id)}
                      className="mt-6 w-full bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700"
                    >
                      Start Attendance
                    </button>

              </div>

            ))}

          </div>

        )}

      </div>

    </div>

  );

} 