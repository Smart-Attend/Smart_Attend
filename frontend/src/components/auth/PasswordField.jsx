import { Eye, EyeOff, Lock } from "lucide-react";
import { useState } from "react";

export default function PasswordField({
  label = "Password",
  value,
  onChange,
  placeholder = "Enter password",
  required = false,
}) {
  const [show, setShow] = useState(false);

  return (
    <div className="space-y-1.5 text-left">
      {label && (
        <label className="block text-xs font-bold text-slate-700 tracking-wide uppercase">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}

      <div
        className="
          flex
          items-center
          gap-3
          rounded-2xl
          border
          border-slate-200
          bg-slate-50/70
          px-4
          py-3.5
          transition-all
          duration-200
          focus-within:border-blue-600
          focus-within:bg-white
          focus-within:ring-4
          focus-within:ring-blue-100/80
          shadow-xs
        "
      >
        <Lock className="text-slate-400 flex-shrink-0" size={19} />

        <input
          type={show ? "text" : "password"}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
          className="
            w-full
            bg-transparent
            outline-none
            text-sm
            font-semibold
            text-slate-800
            placeholder:text-slate-400
          "
        />

        <button
          type="button"
          onClick={() => setShow(!show)}
          className="text-slate-400 hover:text-slate-600 p-1 rounded-lg transition"
          title={show ? "Hide password" : "Show password"}
        >
          {show ? (
            <EyeOff size={18} />
          ) : (
            <Eye size={18} />
          )}
        </button>
      </div>
    </div>
  );
}