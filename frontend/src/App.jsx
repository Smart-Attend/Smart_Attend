import AdminLayout from "./layouts/AdminLayout";
import ChangePassword from "./pages/auth/ChangePassword";
import Dashboard from "./pages/admin/Dashboard";
import Teachers from "./pages/admin/Teachers";
import Students from "./pages/admin/Students";
import Subjects from "./pages/admin/Subjects";
import Sections from "./pages/admin/Sections";
import Classrooms from "./pages/admin/Classrooms";
import Assignments from "./pages/admin/Assignments";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import TeacherDashboard from "./pages/teacher/TeacherDashboard";
import ProtectedAdminRoute from "./components/auth/ProtectedAdminRoute";

import Home from "./pages/auth/Home";
import TeacherLogin from "./pages/auth/TeacherLogin";
import AdminLogin from "./pages/auth/AdminLogin";
import Timetable from "./pages/admin/Timetable";
import StartAttendance from "./pages/teacher/StartAttendance";
import AttendanceReport from "./pages/teacher/AttendanceReport";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Pages */}
        <Route path="/" element={<Home />} />
        <Route path="/admin/change-password" element={<ChangePassword />} />
        <Route path="/teacher/login" element={<TeacherLogin />} />
        <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/teacher/change-password" element={<ChangePassword />} />

        {/* Admin Pages */}
        <Route element={<ProtectedAdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="teachers" element={<Teachers />} />
            <Route path="students" element={<Students />} />
            <Route path="subjects" element={<Subjects />} />
            <Route path="sections" element={<Sections />} />
            <Route path="classrooms" element={<Classrooms />} />
            <Route path="assignments" element={<Assignments />} />
            <Route path="timetable" element={<Timetable />} />
          </Route>
        </Route>

        {/* Teacher Pages */}
        <Route
          path="/teacher/attendance/:sessionId"
          element={<StartAttendance />}
        />
        <Route
          path="/teacher/attendance-report/:sessionId"
          element={<AttendanceReport />}
        />
        <Route
          path="/teacher/attendance-report"
          element={<AttendanceReport />}
        />
        <Route
          path="/teacher/reports"
          element={<AttendanceReport />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;