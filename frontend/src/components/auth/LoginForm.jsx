import { useState } from "react";
import { Mail, ArrowRight, AlertCircle, RefreshCw } from "lucide-react";
import InputField from "./InputField";
import PasswordField from "./PasswordField";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    setErrorMsg("");

    if (!email || !password) {
      setErrorMsg("Please enter both teacher email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/teacher/login", {
        email,
        password,
      });

      if (response.data.success) {
        localStorage.setItem(
          "teacher",
          JSON.stringify({
            teacherId: response.data.teacherId,
            name: response.data.name,
            role: response.data.role,
          })
        );
        navigate("/teacher/dashboard");
      } else {
        setErrorMsg(response.data.message || "Invalid teacher credentials.");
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
    <div className="w-full">
      <div className="mb-8 text-left">
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Welcome Back, Faculty
        </h1>

        <p className="text-slate-500 text-xs sm:text-sm mt-1.5 font-medium">
          Sign in to take facial attendance, view reports, or manage classrooms.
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
          label="Teacher Email Address"
          icon={Mail}
          placeholder="teacher@college.edu"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <PasswordField
          label="Password"
          placeholder="Enter teacher password"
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
            onClick={() => navigate("/teacher/change-password")}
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
            from-blue-600
            to-indigo-600
            hover:from-blue-700
            hover:to-indigo-700
            py-4
            text-white
            font-extrabold
            text-sm
            shadow-xl
            shadow-blue-600/25
            transition
            duration-200
            hover:scale-[1.01]
            flex
            justify-center
            items-center
            gap-2
            disabled:opacity-60
            cursor-pointer
          "
        >
          {loading ? (
            <>
              <RefreshCw size={16} className="animate-spin" />
              Authenticating Faculty...
            </>
          ) : (
            <>
              <span>Sign In to Teacher Portal</span>
              <ArrowRight size={17} />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
