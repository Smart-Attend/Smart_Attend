// import { BrowserRouter, Routes, Route } from "react-router-dom";

// import Login from "./pages/auth/Login";
// import Dashboard from "./pages/teacher/Dashboard";
// import StartAttendance from "./pages/teacher/StartAttendance";
// import AttendanceReport from "./pages/teacher/AttendanceReport";

// import Students from "./pages/admin/Students";
// function App() {
//     return (
//         <BrowserRouter>
//             <Routes>
//                 <Route path="/" element={<Login />} />
//                 <Route path="/dashboard" element={<Dashboard />} />
//                 <Route path="/start-attendance" element={<StartAttendance />} />
//                 <Route path="/attendance-report" element={<AttendanceReport />} />
//                 <Route path="/students" element={<Students />} />
//             </Routes>
//         </BrowserRouter>
//     );
// }

// export default App;


import AdminLayout from "./layouts/AdminLayout";

import Dashboard from "./pages/admin/Dashboard";
import Teachers from "./pages/admin/Teachers";
import Students from "./pages/admin/Students";
import Subjects from "./pages/admin/Subjects";
import Sections from "./pages/admin/Sections";
import Classrooms from "./pages/admin/Classrooms";
import Assignments from "./pages/admin/Assignments";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import TeacherDashboard from "./pages/teacher/TeacherDashboard";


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

  <Route
    path="/teacher/login"
    element={<TeacherLogin />}
  />

  <Route
  path="/teacher/dashboard"
  element={<TeacherDashboard />}
/>

  <Route
    path="/admin/login"
    element={<AdminLogin />}
  />
  

  {/* Admin Pages */}

  <Route path="/admin" element={<AdminLayout />}>

    <Route
      path="dashboard"
      element={<Dashboard />}
    />

    <Route
      path="teachers"
      element={<Teachers />}
    />

    <Route
      path="students"
      element={<Students />}
    />

    <Route
      path="subjects"
      element={<Subjects />}
    />

    <Route
      path="sections"
      element={<Sections />}
    />

    <Route
      path="classrooms"
      element={<Classrooms />}
    />

    <Route
      path="assignments"
      element={<Assignments />}
    />
    
    <Route
    path="timetable"
    element={<Timetable />}
/>
  </Route>

  <Route
    path="/teacher/attendance/:sessionId"
    element={<StartAttendance />}
/>
<Route
    path="/teacher/attendance-report/:sessionId"
    element={<AttendanceReport />}
/>


</Routes>
    </BrowserRouter>
  );
}

export default App;