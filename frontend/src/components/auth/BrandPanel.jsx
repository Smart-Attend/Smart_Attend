import { GraduationCap, ShieldCheck, Camera, BarChart3, Sparkles } from "lucide-react";

function Feature({ icon: Icon, title, desc }) {
  return (
    <div className="flex gap-4 items-start group">
      <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-cyan-300 shadow-sm flex-shrink-0 group-hover:scale-105 group-hover:bg-white/15 transition duration-200">
        <Icon className="w-5 h-5" />
      </div>

      <div>
        <h3 className="font-extrabold text-base text-white tracking-tight">{title}</h3>
        <p className="text-blue-100 text-xs mt-1 leading-relaxed">
          {desc}
        </p>
      </div>
    </div>
  );
}

export default function BrandPanel() {
  return (
    <div className="hidden lg:flex flex-col justify-between p-12 text-white h-full relative overflow-hidden">
      {/* Subtle Background Glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-400/15 rounded-full blur-3xl pointer-events-none"></div>

      <div className="relative z-10">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center backdrop-blur-md shadow-lg shadow-black/10">
            <GraduationCap size={32} className="text-white" />
          </div>

          <div>
            <h1 className="text-3xl font-black tracking-tight text-white">
              Smart Attend
            </h1>
            <p className="text-cyan-200 text-xs font-bold tracking-wide">
              AI Powered Attendance System
            </p>
          </div>
        </div>

        <div className="mt-12 space-y-3">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3.5 py-1 rounded-full text-xs font-bold text-blue-100 backdrop-blur-md">
            <Sparkles size={13} className="text-amber-300" />
            <span>Facial Recognition Suite</span>
          </div>

          <h2 className="text-4xl font-black leading-tight tracking-tight text-white">
            Smart, Fast & Secure Campus Verification.
          </h2>

          <p className="text-blue-100/90 text-sm leading-relaxed max-w-md font-medium">
            Cutting-edge computer vision pipeline with real-time blink liveness detection, automatic room allocation, and instant attendance reports.
          </p>
        </div>
      </div>

      <div className="space-y-6 relative z-10 pt-8 border-t border-white/10">
        <Feature
          icon={Camera}
          title="AI Facial Recognition"
          desc="Automated high-accuracy detection and instant logging in milliseconds."
        />

        <Feature
          icon={ShieldCheck}
          title="Anti-Spoof Liveness Detection"
          desc="Protects against photo and video spoofing using active eye blink tracking."
        />

        <Feature
          icon={BarChart3}
          title="Real-Time Analytics & Reports"
          desc="Instantly download, filter, and print verified classroom attendance logs."
        />
      </div>
    </div>
  );
}