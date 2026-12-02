"use client";

export default function GlobalError({ error, reset }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-6 rounded-2xl shadow-lg border border-slate-200 text-center">
          <h2 className="text-xl font-bold text-slate-800 mb-2">Something went wrong</h2>
          <p className="text-sm text-slate-500 mb-6">{error?.message || "An unexpected error occurred."}</p>
          <button
            onClick={() => reset()}
            className="px-5 py-2.5 bg-[#4F46E5] text-white font-bold rounded-xl shadow-md hover:bg-[#4338CA] transition-colors"
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
