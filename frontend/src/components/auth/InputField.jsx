export default function InputField({
  label,
  icon: Icon,
  type = "text",
  placeholder,
  value,
  onChange,
}) {
  return (
    <div className="space-y-2">

      <label className="block text-sm font-semibold text-gray-700">
        {label}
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
        <Icon className="text-gray-400" size={20} />

        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className="
            w-full
            bg-transparent
            outline-none
            text-gray-700
            placeholder:text-gray-400
          "
        />
      </div>
    </div>
  );
}