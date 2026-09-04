import { Link } from 'react-router-dom';

/**
 * Shared split-screen shell for the auth pages (Login / Signup).
 * Left: brand story panel with live stats. Right: the form card.
 */
export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-[calc(100vh-4rem)] grid grid-cols-1 lg:grid-cols-2">
      {/* ── Brand panel (desktop) ── */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-gradient-to-br from-leaf-800 via-leaf-700 to-leaf-900 p-12 text-white">
        {/* Decorative circles */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-leaf-500/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -left-16 w-96 h-96 bg-harvest-500/10 rounded-full blur-3xl" />

        <Link to="/" className="relative flex items-center gap-3 w-fit group">
          <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/20 backdrop-blur-sm flex items-center justify-center group-hover:bg-white/20 transition-colors">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18m0-18c-2 2-4 4-4 7s2 5 4 5c2 0 4-2 4-5s-2-5-4-7z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 8c-2 1-3 3-3 5m11-5c2 1 3 3 3 5" />
            </svg>
          </div>
          <span className="text-2xl font-bold tracking-tight">
            Crop<span className="text-leaf-300">Guard</span> AI
          </span>
        </Link>

        <div className="relative">
          <h2 className="text-3xl xl:text-4xl font-extrabold leading-tight mb-4 max-w-md">
            Your fields. Your account.<br />
            <span className="text-leaf-300">Protected around the clock.</span>
          </h2>
          <p className="text-white/70 max-w-md leading-relaxed mb-10">
            Register once, add as many fields as you farm, and get satellite health
            monitoring with automatic relief — visible only to you.
          </p>

          <div className="grid grid-cols-3 gap-4 max-w-md">
            <div className="rounded-xl bg-white/10 border border-white/15 backdrop-blur-sm px-4 py-3">
              <p className="text-2xl font-extrabold text-leaf-300">NDVI</p>
              <p className="text-[10px] uppercase tracking-wider text-white/60 mt-0.5">Satellite health</p>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 backdrop-blur-sm px-4 py-3">
              <p className="text-2xl font-extrabold text-harvest-300">SMS</p>
              <p className="text-[10px] uppercase tracking-wider text-white/60 mt-0.5">Urdu alerts</p>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 backdrop-blur-sm px-4 py-3">
              <p className="text-2xl font-extrabold text-white">45K</p>
              <p className="text-[10px] uppercase tracking-wider text-white/60 mt-0.5">Auto relief</p>
            </div>
          </div>
        </div>

        <p className="relative text-white/50 text-xs">
          آپ کی فصل کی حفاظت — ہر وقت، ہر موسم میں
        </p>
      </div>

      {/* ── Form panel ── */}
      <div className="relative flex items-center justify-center px-4 sm:px-8 py-12 bg-soil-50">
        <div className="absolute inset-0 pointer-events-none lg:hidden">
          <div className="absolute -top-24 -right-24 w-80 h-80 bg-leaf-200/30 rounded-full blur-3xl" />
        </div>

        <div className="relative w-full max-w-md animate-fade-in-up">
          <div className="bg-white rounded-2xl shadow-xl shadow-soil-900/5 border border-soil-200 p-6 sm:p-8">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-soil-900">{title}</h1>
              <p className="text-sm text-soil-500 mt-1.5 leading-relaxed">{subtitle}</p>
            </div>
            {children}
          </div>
          {footer && <div className="mt-5 text-center text-sm text-soil-500">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
