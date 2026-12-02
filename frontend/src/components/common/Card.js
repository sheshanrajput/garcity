export default function Card({
  children,
  title,
  subtitle,
  action,
  className = "",
  footer,
  noPadding = false,
  ...props
}) {
  return (
    <div
      className={`bg-white border border-slate-200 rounded-2xl shadow-sm hover:border-slate-300 transition-colors ${className}`}
      {...props}
    >
      {(title || action) && (
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
          <div>
            {title && (
              <h3 className="font-bold text-base text-[#334155] tracking-tight">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
            )}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}

      <div className={noPadding ? "" : "p-6"}>{children}</div>

      {footer && (
        <div className="px-6 py-3.5 bg-slate-50/50 border-t border-slate-100 rounded-b-2xl flex items-center justify-between text-xs text-slate-500">
          {footer}
        </div>
      )}
    </div>
  );
}
