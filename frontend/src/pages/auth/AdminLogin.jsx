import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck, Mail } from "lucide-react";
import { useState } from "react";

import BrandPanel from "../../components/auth/BrandPanel";
import InputField from "../../components/auth/InputField";
import PasswordField from "../../components/auth/PasswordField";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {

  if (!email || !password) {
    alert("Please enter email and password.");
    return;
  }

  try {

    setLoading(true);

    const response = await api.post("/auth/admin/login", {
      email,
      password,
    });

    if (response.data.success) {

      alert("Login Successful!");
      navigate("/admin/dashboard");

    } else {

      alert(response.data.message);

    }

  } catch (error) {

    if (error.response) {
      alert(error.response.data.message);
    } else {
      alert("Server not reachable.");
    }

  } finally {

    setLoading(false);

  }
};
 
  

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900 to-blue-500">

      {/* Background */}
      <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-cyan-400/20 blur-3xl"></div>
      <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-blue-400/20 blur-3xl"></div>

      <div className="relative flex min-h-screen items-center justify-center px-6 py-10">

        <div className="grid w-full max-w-7xl overflow-hidden rounded-[32px] bg-white/10 backdrop-blur-2xl shadow-2xl lg:grid-cols-2">

          {/* Left Side */}
          <div className="bg-gradient-to-br from-indigo-700 via-blue-600 to-cyan-500">
            <BrandPanel />
          </div>

          {/* Right Side */}
          <div className="bg-white p-12 lg:p-16">

            <Link
              to="/"
              className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-8"
            >
              <ArrowLeft size={18} />
              Back to Home
            </Link>

            <span className="text-blue-600 font-semibold flex items-center gap-2">
              <ShieldCheck size={18} />
              ADMIN PORTAL
            </span>

            <h1 className="text-5xl font-bold mt-4 text-gray-800">
              Welcome Admin
            </h1>

            <p className="text-gray-500 mt-3 mb-10">
              Sign in to manage Smart Attend.
            </p>

            <div className="space-y-6">

              <InputField
                label="Admin Email"
                icon={Mail}
                placeholder="admin@college.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <PasswordField
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <div className="flex justify-between text-sm">

                <label className="flex items-center gap-2 text-gray-600">
                  <input type="checkbox" />
                  Remember me
                </label>

                <button className="text-blue-600 hover:underline">
                  Forgot Password?
                </button>

              </div>

              <button
  onClick={handleLogin}
  disabled={loading}
  className="
    w-full
    rounded-2xl
    bg-gradient-to-r
    from-indigo-700
    to-blue-600
    py-4
    text-white
    font-semibold
    text-lg
    shadow-lg
    transition
    hover:scale-[1.02]
    disabled:opacity-60
  "
>
  {loading ? "Signing In..." : "Sign In as Admin"}
</button>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}