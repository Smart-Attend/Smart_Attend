import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import BrandPanel from "../../components/auth/BrandPanel";
import LoginForm from "../../components/auth/LoginForm";

export default function TeacherLogin() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900 to-blue-500">

      {/* Background Blur Circle 1 */}
      <div className="absolute -top-40 -left-32 h-96 w-96 rounded-full bg-cyan-400/20 blur-3xl"></div>

      {/* Background Blur Circle 2 */}
      <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-blue-300/20 blur-3xl"></div>

      <div className="relative flex min-h-screen items-center justify-center px-6 py-10">

        <div className="grid w-full max-w-7xl overflow-hidden rounded-[32px] bg-white/10 backdrop-blur-2xl shadow-2xl lg:grid-cols-2">

          {/* LEFT PANEL */}
          <div className="bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-500">
            <BrandPanel />
          </div>

          {/* RIGHT PANEL */}
          <div className="bg-white p-12 lg:p-16">

            <Link
              to="/"
              className="mb-10 inline-flex items-center gap-2 text-blue-600 hover:text-blue-800"
            >
              <ArrowLeft size={18} />
              Back to Home
            </Link>

            <LoginForm />

          </div>

        </div>

      </div>
    </div>
  );
}