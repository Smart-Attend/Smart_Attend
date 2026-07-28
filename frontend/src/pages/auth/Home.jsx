import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-700 to-cyan-500 flex items-center justify-center p-6">

      <div className="w-full max-w-6xl bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden grid lg:grid-cols-2">

        {/* Left Side */}
        <div className="hidden lg:flex flex-col justify-center px-16 py-20 text-white">

          <h1 className="text-6xl font-extrabold">
            Smart Attend
          </h1>

          <p className="mt-6 text-2xl text-blue-100">
            AI Powered Attendance Management System
          </p>

          <p className="mt-10 text-lg text-blue-200 leading-8">
            Mark attendance faster, smarter and more securely
            using Face Recognition and Liveness Detection.
          </p>

          <div className="mt-12 flex gap-10">

            <div>
              <h2 className="text-4xl font-bold">99%</h2>
              <p className="text-blue-200">Recognition Accuracy</p>
            </div>

            <div>
              <h2 className="text-4xl font-bold">100%</h2>
              <p className="text-blue-200">Paperless</p>
            </div>

          </div>

        </div>

        {/* Right Side */}

        <div className="bg-white p-10 md:p-16 flex flex-col justify-center">

          <h2 className="text-4xl font-bold text-gray-800">
            Welcome 👋
          </h2>

          <p className="text-gray-500 mt-3 mb-10">
            Choose how you want to continue
          </p>

          <Link
            to="/teacher/login"
            className="w-full mb-6"
          >
            <button className="w-full bg-blue-700 hover:bg-blue-800 text-white py-5 rounded-2xl text-xl font-semibold shadow-lg transition duration-300 hover:scale-105">

              👨‍🏫 Teacher Login

            </button>
          </Link>

          <Link
            to="/admin/login"
            className="w-full"
          >
            <button className="w-full bg-gray-900 hover:bg-black text-white py-5 rounded-2xl text-xl font-semibold shadow-lg transition duration-300 hover:scale-105">

              👨‍💼 Admin Login

            </button>
          </Link>

          <p className="mt-12 text-center text-gray-500">

            Smart Attend © 2026

          </p>

        </div>

      </div>

    </div>
  );
}

export default Home;