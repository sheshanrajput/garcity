export default function Badge({
  children,
  variant = "default",
  size = "md",
  className = "",
}) {
  const sizeStyles = {
    sm: "px-2 py-0.5 text-[10px]",
    md: "px-2.5 py-1 text-xs",
    lg: "px-3 py-1.5 text-sm",
  };

  // Strictly adhering to: Royal Purple (#4F46E5), Lavender (#A78BFA), White (#FFFFFF), Slate (#334155)
  const variantStyles = {
    default: "bg-[#F5F3FF] text-[#4F46E5] border border-[#A78BFA]/40",
    royal: "bg-[#4F46E5] text-white",
    lavender: "bg-[#A78BFA] text-white",
    purple: "bg-[#4F46E5] text-white",
    success: "bg-[#F5F3FF] text-[#4F46E5] border border-[#A78BFA]",
    warning: "bg-[#FAF8FF] text-[#334155] border border-[#A78BFA]/60",
    danger: "bg-[#334155] text-white",
    info: "bg-[#F5F3FF] text-[#4F46E5] border border-[#A78BFA]/50",
    neutral: "bg-slate-100 text-[#334155] border border-slate-200",
  };

  return (
    <span
      className={`inline-flex items-center font-semibold rounded-full tracking-wide ${
        sizeStyles[size] || sizeStyles.md
      } ${variantStyles[variant] || variantStyles.default} ${className}`}
    >
      {children}
    </span>
  );
}
