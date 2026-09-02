import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ShieldCheck, Mail, Lock, AlertCircle, RefreshCw } from "lucide-react";
import { useState } from "react";

import BrandPanel from "../../components/auth/BrandPanel";
import InputField from "../../components/auth/InputField";
import PasswordField from "../../components/auth/PasswordField";
import api from "../../api/api";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    setErrorMsg("");

    if (!email || !password) {
      setErrorMsg("Please enter both admin email and password.");
      return;
    }

    try {
      setLoading(true);
      const response = await api.post("/auth/admin/login", {
        email,
        password,
      });

      if (response.data.success) {
        localStorage.setItem("adminLoggedIn", "true");
        navigate("/admin/dashboard");
      } else {
        setErrorMsg(response.data.message || "Invalid admin credentials.");
      }
    } catch (error) {
      if (error.response?.data?.message) {
        setErrorMsg(error.response.data.message);
      } else {
        setErrorMsg("Server not reachable. Please check your connection.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex items-center justify-center p-4 sm:p-6 selection:bg-blue-600 selection:text-white">
      {/* Background Glows */}
      <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-blue-600/20 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-cyan-400/15 blur-[120px] pointer-events-none"></div>

      <div className="relative w-full max-w-6xl overflow-hidden rounded-[32px] bg-slate-900/60 border border-white/10 backdrop-blur-2xl shadow-2xl grid lg:grid-cols-12">
        {/* Left Side: Brand Panel */}
        <div className="lg:col-span-6 bg-gradient-to-br from-indigo-700 via-blue-600 to-cyan-600 hidden lg:block">
          <BrandPanel />
        </div>

        {/* Right Side: Login Form */}
        <div className="lg:col-span-6 bg-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-8">
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-blue-600 transition"
              >
                <ArrowLeft size={16} />
                Back to Portal Select
              </Link>

              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-blue-700 bg-blue-50 border border-blue-200/60 px-3 py-1 rounded-full">
                <ShieldCheck size={13} className="text-blue-600" />
                ADMIN PORTAL
              </span>
            </div>

            <div className="mb-8">
              <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                Institutional Admin
              </h1>
              <p className="text-slate-500 text-xs sm:text-sm mt-1.5 font-medium">
                Sign in to manage faculty, student datasets, and timetables.
              </p>
            </div>

            {errorMsg && (
              <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-3 text-rose-700 text-xs font-bold animate-in fade-in">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <div>{errorMsg}</div>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-5">
              <InputField
                label="Admin Email Address"
                icon={Mail}
                placeholder="admin@college.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <PasswordField
                label="Password"
                placeholder="Enter admin password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <div className="flex justify-between items-center text-xs font-semibold">
                <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
                  />
                  <span>Remember session</span>
                </label>

                <button
                  type="button"
                  onClick={() => navigate("/admin/change-password")}
                  className="text-blue-600 hover:text-blue-800 transition"
                >
                  Change Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="
                  w-full
                  rounded-2xl
                  bg-gradient-to-r
                  from-slate-900
                  to-blue-700
                  hover:from-black
                  hover:to-blue-800
                  py-4
                  text-white
                  font-extrabold
                  text-sm
                  shadow-xl
                  shadow-blue-600/20
                  transition
                  duration-200
                  hover:scale-[1.01]
                  disabled:opacity-60
                  cursor-pointer
                  flex
                  items-center
                  justify-center
                  gap-2
                "
              >
                {loading ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    Authenticating Admin...
                  </>
                ) : (
                  <>
                    <ShieldCheck size={18} />
                    Sign In to Admin Control
                  </>
                )}
              </button>
            </form>
          </div>

          <p className="mt-8 text-center text-[11px] text-slate-400 font-medium">
            Smart Attend Institutional Portal • Secured with SSL
          </p>
        </div>
      </div>
    </div>
  );
}