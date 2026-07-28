import { GraduationCap, ShieldCheck, Camera, BarChart3 } from "lucide-react";

function Feature({ icon, title, desc }) {
  return (
    <div className="flex gap-4 items-start">
      <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center">
        {icon}
      </div>

      <div>
        <h3 className="font-semibold text-lg">{title}</h3>
        <p className="text-blue-100 text-sm mt-1">
          {desc}
        </p>
      </div>
    </div>
  );
}

export default function BrandPanel() {
  return (
    <div className="hidden lg:flex flex-col justify-between p-14 text-white h-full">

      <div>

        <div className="flex items-center gap-4">

          <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-md">

            <GraduationCap size={34} />

          </div>

          <div>

            <h1 className="text-4xl font-bold">
              Smart Attend
            </h1>

            <p className="text-blue-100 mt-1">
              AI Powered Attendance System
            </p>

          </div>

        </div>

        <h2 className="text-5xl font-bold mt-16 leading-tight">
          Welcome Back,
          <br />
        Smart Attend
        </h2>

        <p className="mt-6 text-blue-100 leading-8 text-lg">
          AI-powered attendance management with
face recognition, blink detection,
live camera verification, and automatic reports.
        </p>

      </div>

      <div className="space-y-8">

        <Feature
          icon={<Camera />}
          title="AI Face Recognition"
          desc="Attendance is marked automatically using face recognition."
        />

        <Feature
          icon={<ShieldCheck />}
          title="Secure Authentication"
          desc="Your account is protected using encrypted login."
        />

        <Feature
          icon={<BarChart3 />}
          title="Instant Reports"
          desc="Generate daily and monthly attendance reports."
        />

      </div>

    </div>
  );
}