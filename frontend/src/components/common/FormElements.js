"use client";

export function FormField({ label, error, required, children, helper, className = "" }) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="block text-xs font-semibold text-[#334155]">
          {label} {required && <span className="text-[#334155]">*</span>}
        </label>
      )}
      {children}
      {helper && !error && <p className="text-[11px] text-slate-500">{helper}</p>}
      {error && <p className="text-[11px] text-[#334155] font-medium">{error}</p>}
    </div>
  );
}

export function Input({
  label,
  error,
  required,
  helper,
  className = "",
  type = "text",
  ...props
}) {
  return (
    <FormField label={label} error={error} required={required} helper={helper}>
      <input
        type={type}
        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-[#334155] placeholder-slate-400 bg-white transition duration-150 focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/20 focus:border-[#4F46E5] ${
          error ? "border-[#A78BFA] focus:border-[#4F46E5]" : "border-slate-200"
        } ${className}`}
        {...props}
      />
    </FormField>
  );
}

export function Select({
  label,
  error,
  required,
  helper,
  options = [],
  className = "",
  ...props
}) {
  return (
    <FormField label={label} error={error} required={required} helper={helper}>
      <select
        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-[#334155] bg-white transition duration-150 focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/20 focus:border-[#4F46E5] ${
          error ? "border-[#A78BFA]" : "border-slate-200"
        } ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </FormField>
  );
}

export function Textarea({
  label,
  error,
  required,
  helper,
  className = "",
  rows = 3,
  ...props
}) {
  return (
    <FormField label={label} error={error} required={required} helper={helper}>
      <textarea
        rows={rows}
        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-[#334155] placeholder-slate-400 bg-white transition duration-150 focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/20 focus:border-[#4F46E5] ${
          error ? "border-[#A78BFA]" : "border-slate-200"
        } ${className}`}
        {...props}
      />
    </FormField>
  );
}
