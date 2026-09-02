import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, KeyRound, Mail, Lock, CheckCircle2, AlertCircle, RefreshCw } from "lucide-react";
import api from "../../api/api";
import InputField from "../../components/auth/InputField";
import PasswordField from "../../components/auth/PasswordField";

export default function ChangePassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const isTeacher = window.location.pathname.startsWith("/teacher/");

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!email || !currentPassword || !newPassword || !confirmPassword) {
      setErrorMsg("Please fill in all fields.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg("New passwords do not match.");
      return;
    }

    if (newPassword.length < 6) {
      setErrorMsg("New password must be at least 6 characters.");
      return;
    }

    try {
      setLoading(true);

      const endpoint = isTeacher
        ? "/teachers/change-password"
        : "/auth/admin/change-password";

      const response = await api.post(endpoint, {
        email,
        currentPassword,
        newPassword,
      });

      const responseText = typeof response.data === "string" ? response.data : "Password changed successfully";
      setSuccessMsg(responseText);

      setTimeout(() => {
        navigate(isTeacher ? "/teacher/login" : "/admin/login");
      }, 1500);
    } catch (error) {
      if (error.response?.data) {
        setErrorMsg(
          typeof error.response.data === "string"
            ? error.response.data
            : error.response.data.message || "Failed to change password."
        );
      } else {
        setErrorMsg("Server not reachable. Please check your connection.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-4 sm:p-6 selection:bg-blue-600 selection:text-white relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-blue-600/20 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-cyan-400/15 blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-8 sm:p-10 border border-slate-200/90 animate-in fade-in zoom-in duration-200">
        <button
          type="button"
          onClick={() => navigate(isTeacher ? "/teacher/login" : "/admin/login")}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-blue-600 transition mb-6"
        >
          <ArrowLeft size={16} />
          Back to Login
        </button>

        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-200/60 flex items-center justify-center text-blue-600">
            <KeyRound size={20} />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Change Password
            </h1>
          </div>
        </div>

        <p className="text-slate-500 text-xs sm:text-sm mb-6 font-medium">
          {isTeacher
            ? "Update your temporary password to a secure new password."
            : "Update your institutional admin credentials."}
        </p>

        {errorMsg && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-3 text-rose-700 text-xs font-bold animate-in fade-in">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>{errorMsg}</div>
          </div>
        )}

        {successMsg && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-emerald-800 text-xs font-bold animate-in fade-in">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-600" />
            <div>{successMsg} — Redirecting to login...</div>
          </div>
        )}

        <form onSubmit={handleChangePassword} className="space-y-4">
          <InputField
            label={isTeacher ? "Teacher Email" : "Admin Email"}
            icon={Mail}
            type="email"
            placeholder={isTeacher ? "teacher@college.edu" : "admin@college.edu"}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <PasswordField
            label={isTeacher ? "Temporary / Current Password" : "Current Password"}
            placeholder="Enter current password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />

          <PasswordField
            label="New Password"
            placeholder="Enter new password (min. 6 chars)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />

          <PasswordField
            label="Confirm New Password"
            placeholder="Re-enter new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          <div className="pt-2 space-y-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-blue-600 hover:bg-blue-700 py-3.5 text-white font-extrabold text-sm shadow-lg shadow-blue-600/25 transition disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <RefreshCw size={16} className="animate-spin" />
                  Updating Password...
                </>
              ) : (
                "Update Password"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
