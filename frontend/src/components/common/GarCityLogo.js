"use client";

export default function GarCityLogo({ showTagline = false, size = "md" }) {
  const iconSize = size === "sm" ? "h-8 w-8" : "h-9 w-9";
  const textSize = size === "sm" ? "text-base" : "text-lg";

  return (
    <div className="flex items-center gap-2.5 select-none">
      {/* Custom Architectural Demo Logo Mark */}
      <div
        className={`${iconSize} rounded-xl bg-[#4F46E5] text-white flex items-center justify-center shadow-xs shrink-0`}
      >
        <svg
          className="w-5 h-5"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Roofline */}
          <path
            d="M3 10.5L12 3.5L21 10.5"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* City Towers + Home Base */}
          <path
            d="M5.5 10.5V19.5H18.5V10.5"
            stroke="white"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Architectural Window Grid */}
          <rect x="9.5" y="10" width="2" height="2" rx="0.4" fill="#A78BFA" />
          <rect x="12.5" y="10" width="2" height="2" rx="0.4" fill="#A78BFA" />
          <rect x="9.5" y="13" width="2" height="2" rx="0.4" fill="white" />
          <rect x="12.5" y="13" width="2" height="2" rx="0.4" fill="white" />
          {/* Doorway */}
          <path
            d="M10.5 19.5V16.8C10.5 16.3582 10.8582 16 11.3 16H12.7C13.1418 16 13.5 16.3582 13.5 16.8V19.5"
            stroke="white"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="leading-tight">
        <div className="flex items-center gap-1.5">
          <span className={`${textSize} font-bold tracking-tight text-foreground`}>
            Gar<span className="text-[#4F46E5] dark:text-[#A78BFA]">City</span>
          </span>
        </div>
        {showTagline && (
          <p className="hidden sm:block text-[10px] text-muted-foreground font-medium">
            Find Your Place. Build Your Future.
          </p>
        )}
      </div>
    </div>
  );
}
