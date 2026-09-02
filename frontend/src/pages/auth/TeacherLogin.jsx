import { Link } from "react-router-dom";
import { ArrowLeft, Users } from "lucide-react";

import BrandPanel from "../../components/auth/BrandPanel";
import LoginForm from "../../components/auth/LoginForm";

export default function TeacherLogin() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex items-center justify-center p-4 sm:p-6 selection:bg-blue-600 selection:text-white">
      {/* Background Glows */}
      <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-blue-600/20 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-indigo-500/15 blur-[120px] pointer-events-none"></div>

      <div className="relative w-full max-w-6xl overflow-hidden rounded-[32px] bg-slate-900/60 border border-white/10 backdrop-blur-2xl shadow-2xl grid lg:grid-cols-12">
        {/* Left Side: Brand Panel */}
        <div className="lg:col-span-6 bg-gradient-to-br from-blue-700 via-indigo-700 to-cyan-600 hidden lg:block">
          <BrandPanel />
        </div>

        {/* Right Side: Login Form Container */}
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
                <Users size={13} className="text-blue-600" />
                FACULTY PORTAL
              </span>
            </div>

            <LoginForm />
          </div>

          <p className="mt-8 text-center text-[11px] text-slate-400 font-medium">
            Smart Attend Faculty Portal • Secured with SSL
          </p>
        </div>
      </div>
    </div>
  );
}