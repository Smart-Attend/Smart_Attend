import { Link } from "react-router-dom";
import {
  Sparkles,
  Camera,
  ShieldCheck,
  Zap,
  ArrowRight,
  GraduationCap,
  Users,
  CheckCircle2,
  Layers,
  Lock,
} from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white flex flex-col justify-between relative overflow-hidden selection:bg-blue-600 selection:text-white">
      {/* Dynamic Background Glow Elements */}
      <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-blue-600/20 blur-[120px] pointer-events-none"></div>
      <div className="absolute top-1/2 -right-40 w-96 h-96 rounded-full bg-indigo-500/15 blur-[120px] pointer-events-none"></div>
      <div className="absolute -bottom-40 left-1/3 w-96 h-96 rounded-full bg-cyan-500/15 blur-[120px] pointer-events-none"></div>

      {/* Top Brand Header */}
      <header className="relative z-10 max-w-7xl mx-auto w-full px-6 py-6 flex justify-between items-center border-b border-white/10">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/30 border border-white/20">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-white flex items-center gap-1.5">
              Smart Attend
            </h1>
            <span className="text-[10px] font-bold text-cyan-300 uppercase tracking-wider block">
              Facial AI Attendance
            </span>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 bg-white/5 border border-white/10 px-3.5 py-1.5 rounded-full text-xs font-semibold text-slate-300 backdrop-blur-md">
          <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)] animate-pulse"></span>
          <span>AI Engine Active</span>
        </div>
      </header>

      {/* Main Hero Container */}
      <main className="relative z-10 max-w-6xl mx-auto w-full px-6 py-12 md:py-16 my-auto">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Hero Showcase */}
          <div className="lg:col-span-7 space-y-8 text-left">
            <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-400/20 px-4 py-1.5 rounded-full text-xs font-extrabold text-blue-300 backdrop-blur-md">
              <Sparkles size={14} className="text-cyan-400" />
              <span>Next-Gen Facial AI & Liveness Detection</span>
            </div>

            <div className="space-y-4">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1] text-white">
                Attendance, <br />
                <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-300 bg-clip-text text-transparent">
                  Automated in Seconds.
                </span>
              </h1>
              <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-xl font-medium">
                Eliminate roll calls and proxy attendance with real-time multi-angle facial recognition, anti-spoofing liveness verification, and instant institutional reports.
              </p>
            </div>

            {/* Metrics Ribbon */}
            <div className="grid grid-cols-3 gap-4 pt-2 max-w-lg">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-md">
                <div className="text-2xl sm:text-3xl font-black text-white">99.4%</div>
                <div className="text-xs text-slate-400 mt-0.5 font-medium">Recognition Accuracy</div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-md">
                <div className="text-2xl sm:text-3xl font-black text-cyan-400">&lt; 0.2s</div>
                <div className="text-xs text-slate-400 mt-0.5 font-medium">Detection Speed</div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-md">
                <div className="text-2xl sm:text-3xl font-black text-emerald-400">100%</div>
                <div className="text-xs text-slate-400 mt-0.5 font-medium">Paperless & Cloud</div>
              </div>
            </div>

            {/* Features Pill List */}
            <div className="flex flex-wrap gap-3 pt-2 text-xs font-bold text-slate-300">
              <span className="inline-flex items-center gap-1.5 bg-white/5 border border-white/10 px-3 py-1.5 rounded-xl">
                <Camera size={14} className="text-blue-400" /> Multi-Angle Camera Scanner
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white/5 border border-white/10 px-3 py-1.5 rounded-xl">
                <ShieldCheck size={14} className="text-emerald-400" /> Anti-Spoof Liveness
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white/5 border border-white/10 px-3 py-1.5 rounded-xl">
                <Layers size={14} className="text-purple-400" /> Combine Sections Support
              </span>
            </div>
          </div>

          {/* Right Column: Portal Access Cards */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white/10 backdrop-blur-2xl border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
              <div>
                <span className="text-xs font-extrabold text-blue-300 uppercase tracking-wider">
                  Access Portal
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
                  Choose Your Role
                </h2>
                <p className="text-slate-300 text-xs sm:text-sm mt-1">
                  Sign in to your designated academic or administrative dashboard.
                </p>
              </div>

              <div className="space-y-4">
                {/* Teacher Login Card */}
                <Link
                  to="/teacher/login"
                  className="group block bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 rounded-2xl p-5 shadow-lg shadow-blue-600/30 transition-all duration-200 hover:-translate-y-1 border border-white/20"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center text-white text-xl">
                        <Users className="w-6 h-6" />
                      </div>
                      <div className="text-left">
                        <div className="font-black text-lg text-white group-hover:text-white">
                          Faculty / Teacher
                        </div>
                        <div className="text-xs text-blue-100 font-medium">
                          Launch attendance, manage rooms & reports
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-5 h-5 text-white transform group-hover:translate-x-1 transition duration-200 flex-shrink-0" />
                  </div>
                </Link>

                {/* Admin Login Card */}
                <Link
                  to="/admin/login"
                  className="group block bg-slate-900/90 hover:bg-slate-900 border border-slate-700/80 hover:border-slate-600 rounded-2xl p-5 shadow-lg transition-all duration-200 hover:-translate-y-1"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-400">
                        <Lock className="w-6 h-6" />
                      </div>
                      <div className="text-left">
                        <div className="font-black text-lg text-white">
                          Institutional Admin
                        </div>
                        <div className="text-xs text-slate-400 font-medium">
                          Manage faculty, students, datasets & timetable
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-white transform group-hover:translate-x-1 transition duration-200 flex-shrink-0" />
                  </div>
                </Link>
              </div>

              {/* Safety notice */}
              <div className="pt-2 text-center text-[11px] text-slate-400 flex items-center justify-center gap-1.5 font-medium">
                <CheckCircle2 size={13} className="text-emerald-400" />
                <span>Protected by 256-Bit Encrypted Authentication</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 max-w-7xl mx-auto w-full px-6 py-6 border-t border-white/10 text-center text-xs text-slate-400 flex flex-col sm:flex-row justify-between items-center gap-2">
        <p>Smart Attend © 2026 • AI-Powered Attendance Management Platform</p>
        <p className="text-slate-400 font-semibold">Face Recognition & Liveness Verification</p>
      </footer>
    </div>
  );
}