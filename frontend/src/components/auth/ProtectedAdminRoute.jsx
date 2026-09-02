import { Navigate, Outlet } from "react-router-dom";

export default function ProtectedAdminRoute() {
const isAdminLoggedIn =
localStorage.getItem("adminLoggedIn") === "true";

if (!isAdminLoggedIn) {
return <Navigate to="/admin/login" replace />;
}

return <Outlet />;
}
