"use client";

export default function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  className = "",
  type = "button",
  onClick,
  icon,
  ...props
}) {
  const baseStyles =
    "inline-flex items-center justify-center font-medium transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer";

  const sizeStyles = {
    sm: "px-3 py-1.5 text-xs rounded-lg gap-1.5",
    md: "px-4 py-2.5 text-sm rounded-xl gap-2",
    lg: "px-6 py-3 text-base rounded-xl gap-2.5",
  };

  const variantStyles = {
    primary:
      "bg-[#4F46E5] hover:bg-[#4338CA] text-white shadow-sm shadow-indigo-100 focus:ring-[#4F46E5]",
    secondary:
      "bg-white hover:bg-[#F5F3FF] text-[#4F46E5] border border-[#4F46E5] focus:ring-[#4F46E5]",
    outline:
      "bg-white hover:bg-slate-50 text-[#334155] border border-slate-200 focus:ring-slate-300",
    ghost:
      "bg-transparent hover:bg-[#F5F3FF] text-[#4F46E5] focus:ring-[#4F46E5]",
    danger:
      "bg-[#334155] hover:bg-[#1E293B] text-white shadow-sm focus:ring-[#334155]",
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`${baseStyles} ${sizeStyles[size] || sizeStyles.md} ${
        variantStyles[variant] || variantStyles.primary
      } ${className}`}
      {...props}
    >
      {loading && (
        <svg
          className="animate-spin -ml-1 mr-2 h-4 w-4 text-current"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v8H4z"
          />
        </svg>
      )}
      {!loading && icon && <span className="inline-flex">{icon}</span>}
      {children}
    </button>
  );
}
