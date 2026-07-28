import { Eye, EyeOff, Lock } from "lucide-react";
import { useState } from "react";

export default function PasswordField({
  value,
  onChange,
}) {
  const [show, setShow] = useState(false);

  return (
    <div className="space-y-2">

      <label className="block text-sm font-semibold text-gray-700">
        Password
      </label>

      <div
        className="
          flex
          items-center
          gap-3
          rounded-2xl
          border
          border-gray-300
          bg-gray-50
          px-5
          py-4
          transition-all
          duration-300
          focus-within:border-blue-600
          focus-within:bg-white
          focus-within:ring-4
          focus-within:ring-blue-100
        "
      >

        <Lock className="text-gray-400" size={20} />

        <input
          type={show ? "text" : "password"}
          placeholder="Enter your password"
          value={value}
          onChange={onChange}
          className="
            w-full
            bg-transparent
            outline-none
          "
        />

        <button
          type="button"
          onClick={() => setShow(!show)}
        >
          {show ? (
            <EyeOff className="text-gray-500" size={20} />
          ) : (
            <Eye className="text-gray-500" size={20} />
          )}
        </button>

      </div>
    </div>
  );
}