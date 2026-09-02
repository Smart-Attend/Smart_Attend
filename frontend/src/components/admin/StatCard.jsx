import { TrendingUp, ArrowUpRight } from "lucide-react";

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  gradient = "from-blue-600 to-indigo-600",
  bgLight = "bg-blue-50 text-blue-700 border-blue-100",
  trend,
  onClick,
}) {
  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm hover:shadow-md transition-all duration-200 ${
        onClick ? "cursor-pointer hover:-translate-y-0.5" : ""
      }`}
    >
      <div className="flex items-start justify-between">
        <div
          className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${gradient} text-white flex items-center justify-center shadow-md shadow-slate-900/10`}
        >
          {Icon && <Icon className="w-6 h-6" />}
        </div>

        {trend && (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200/60">
            <ArrowUpRight size={13} />
            {trend}
          </span>
        )}
      </div>

      <div className="mt-4">
        <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          {value}
        </div>
        <div className="text-sm font-bold text-slate-700 mt-0.5">{title}</div>
        {subtitle && (
          <p className="text-xs text-slate-400 mt-1 font-medium">{subtitle}</p>
        )}
      </div>
    </div>
  );
}