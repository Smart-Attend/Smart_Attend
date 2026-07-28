import { useState } from "react";
import { Mail } from "lucide-react";
import { ArrowRight } from "lucide-react";
import InputField from "./InputField";
import PasswordField from "./PasswordField";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";

export default function LoginForm() {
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

        alert("Login Successful!");

        navigate("/teacher/dashboard");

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
    <div className="w-full max-w-md">

      <div className="mb-10">

        <span className="text-blue-600 font-semibold">
          SMART ATTEND
        </span>

        <h1 className="text-5xl font-bold mt-3 text-gray-800">
          Welcome Back
        </h1>

        <p className="text-gray-500 mt-3 leading-7">
          Sign in to continue to your teacher dashboard.
        </p>

      </div>

      <div className="space-y-6">

        <InputField
          label="Email"
          icon={Mail}
          placeholder="teacher@college.edu"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <PasswordField
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <div className="flex justify-between text-sm">

          <label className="flex gap-2 items-center text-gray-600">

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
    from-blue-700
    to-blue-500
    py-4
    text-white
    font-semibold
    text-lg
    shadow-lg
    transition
    duration-300
    hover:-translate-y-1
    hover:shadow-xl
    flex
    justify-center
    items-center
    gap-2
    disabled:opacity-60
  "
>
  {loading ? "Signing In..." : "Sign In"}

  <ArrowRight size={18} />
</button>

       

      </div>

    </div>
  );
}
