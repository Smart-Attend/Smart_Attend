export default function InputField({
  label,
  icon: Icon,
  type = "text",
  placeholder,
  value,
  onChange,
  required = false,
}) {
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
        {Icon && <Icon className="text-slate-400 flex-shrink-0" size={19} />}

        <input
          type={type}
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
      </div>
    </div>
  );
}