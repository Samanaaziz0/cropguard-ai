import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="relative overflow-hidden bg-soil-50">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-24 -right-24 w-[30rem] h-[30rem] bg-leaf-200/40 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -left-32 w-96 h-96 bg-harvest-200/25 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-72 h-72 bg-leaf-100/40 rounded-full blur-3xl" />
      </div>

      {/* ═══════════ HERO ═══════════ */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="min-h-[calc(100vh-4rem)] grid grid-cols-1 lg:grid-cols-2 gap-12 items-center py-14 sm:py-20">
          {/* Left — copy */}
          <div className="text-center lg:text-left">
            <div className="mb-6 flex justify-center lg:justify-start">
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-leaf-100 text-leaf-700 text-xs font-semibold border border-leaf-200">
                <span className="w-2 h-2 rounded-full bg-leaf-500 animate-pulse" />
                AI-Powered Crop Monitoring for Pakistan
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl xl:text-6xl font-extrabold tracking-tight text-soil-900 mb-5 leading-[1.1]">
              Protect every acre.
              <br />
              <span className="bg-gradient-to-r from-leaf-600 via-leaf-500 to-harvest-600 bg-clip-text text-transparent">
                Get paid when drought strikes.
              </span>
            </h1>

            <p className="text-lg text-soil-600 max-w-xl mb-4 leading-relaxed mx-auto lg:mx-0">
              CropGuard AI watches your fields from space. The moment crop damage
              is detected, you get an SMS in Urdu — and relief money is
              dispatched automatically.
            </p>

            <p
              className="text-base text-leaf-800/80 mb-8 text-center lg:text-right"
              dir="rtl"
              lang="ur"
              style={{ fontFamily: "'Noto Nastaliq Urdu', 'Jameel Noori Nastaleeq', serif" }}
            >
              آپ کی فصل کی حفاظت — مصیبت سے پہلے امداد تک
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
              {user ? (
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 px-8 py-3.5 bg-leaf-600 hover:bg-leaf-700 text-white rounded-xl font-semibold shadow-lg shadow-leaf-600/25 hover:shadow-xl transition-all duration-200 active:scale-[0.97]"
                >
                  Go to My Dashboard
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              ) : (
                <>
                  <Link
                    to="/signup"
                    className="inline-flex items-center gap-2 px-8 py-3.5 bg-leaf-600 hover:bg-leaf-700 text-white rounded-xl font-semibold shadow-lg shadow-leaf-600/25 hover:shadow-xl transition-all duration-200 active:scale-[0.97]"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0a3 3 0 11-6 0 3 3 0 016 0zm-3 6h-6a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v2m-7 5h7" />
                    </svg>
                    Create Free Account
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 px-6 py-3.5 border-2 border-soil-200 hover:border-leaf-400 text-soil-700 hover:text-leaf-700 rounded-xl font-medium transition-all duration-200"
                  >
                    Log In
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                </>
              )}
            </div>

            {/* Trust stats */}
            <div className="mt-10 grid grid-cols-3 gap-4 max-w-md mx-auto lg:mx-0">
              {[
                { value: '30', unit: 'days', label: 'Health history' },
                { value: '24/7', unit: '', label: 'Satellite watch' },
                { value: '45K', unit: 'PKR', label: 'Auto relief' },
              ].map((s) => (
                <div key={s.label} className="rounded-xl bg-white/70 backdrop-blur-sm border border-soil-200 px-3 py-3 text-center lg:text-left">
                  <p className="text-xl font-extrabold text-soil-900">
                    {s.value}
                    {s.unit && <span className="text-xs font-semibold text-soil-400 ml-1">{s.unit}</span>}
                  </p>
                  <p className="text-[10px] uppercase tracking-wider text-soil-400 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right — dashboard mockup (pure CSS/SVG) */}
          <div className="relative hidden lg:block">
            <div className="relative animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
              {/* Main card */}
              <div className="relative bg-white rounded-2xl shadow-2xl shadow-leaf-900/10 border border-soil-200 p-6 w-full max-w-md mx-auto">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-soil-400">Field Dashboard</p>
                    <p className="text-sm font-bold text-soil-800">Wheat · Near Lahore</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-leaf-100 text-leaf-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-leaf-500 animate-pulse" />
                    HEALTHY
                  </span>
                </div>

                {/* NDVI + chart */}
                <div className="flex items-end justify-between mb-4">
                  <div>
                    <p className="text-4xl font-extrabold text-soil-900">0.74</p>
                    <p className="text-[10px] uppercase tracking-wider text-soil-400">NDVI vegetation index</p>
                  </div>
                  <svg viewBox="0 0 200 80" className="w-44 h-16">
                    <defs>
                      <linearGradient id="ndviFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#349c34" stopOpacity="0.35" />
                        <stop offset="100%" stopColor="#349c34" stopOpacity="0.02" />
                      </linearGradient>
                    </defs>
                    <path d="M0 62 L20 55 L40 60 L60 48 L80 52 L100 40 L120 44 L140 32 L160 36 L180 26 L200 30 L200 80 L0 80 Z" fill="url(#ndviFill)" />
                    <path d="M0 62 L20 55 L40 60 L60 48 L80 52 L100 40 L120 44 L140 32 L160 36 L180 26 L200 30" fill="none" stroke="#349c34" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    <circle cx="200" cy="30" r="4" fill="#349c34" stroke="white" strokeWidth="2" />
                  </svg>
                </div>

                {/* Mini stats */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg bg-soil-50 border border-soil-100 px-3 py-2.5">
                    <p className="text-[10px] uppercase tracking-wider text-soil-400">Rainfall</p>
                    <p className="text-sm font-bold text-leaf-600">4.2 mm today</p>
                  </div>
                  <div className="rounded-lg bg-soil-50 border border-soil-100 px-3 py-2.5">
                    <p className="text-[10px] uppercase tracking-wider text-soil-400">Temperature</p>
                    <p className="text-sm font-bold text-harvest-600">31°C stable</p>
                  </div>
                </div>
              </div>

              {/* Floating alert chip */}
              <div className="absolute -left-8 top-8 bg-white rounded-xl shadow-xl border border-harvest-200 px-4 py-3 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-harvest-100 flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4 text-harvest-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-soil-800">Heat-stress watch</p>
                    <p className="text-[10px] text-soil-400">Prevention advice ready</p>
                  </div>
                </div>
              </div>

              {/* Floating SMS chip */}
              <div className="absolute -right-6 bottom-10 bg-gradient-to-br from-leaf-700 to-leaf-800 rounded-xl shadow-xl px-4 py-3 text-white animate-fade-in-up" style={{ animationDelay: '0.9s' }}>
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-xs font-bold">SMS dispatched</p>
                    <p className="text-[10px] text-white/60">0300 1234567 · Urdu alert</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════ HOW IT WORKS ═══════════ */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-soil-900 mb-3">
            From signup to relief in four steps
          </h2>
          <p className="text-sm text-soil-500 max-w-xl mx-auto">
            No paperwork, no office visits — everything happens from your phone.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              step: 1,
              title: 'Create your account',
              detail: 'Register once with your name, CNIC, and mobile number.',
              icon: (
                <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0a3 3 0 11-6 0 3 3 0 016 0zm-3 6h-6a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v2m-7 5h7" />
              ),
            },
            {
              step: 2,
              title: 'Add your fields',
              detail: 'Pin every field you farm on the map — as many areas as you like.',
              icon: (
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              ),
            },
            {
              step: 3,
              title: 'We watch from space',
              detail: 'NDVI satellite data tracks crop health every day, privately for you.',
              icon: (
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              ),
            },
            {
              step: 4,
              title: 'Damage → instant relief',
              detail: 'Drought detected? Urdu SMS lands on your phone and relief is disbursed.',
              icon: (
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              ),
            },
          ].map((s) => (
            <div
              key={s.step}
              className="relative bg-white rounded-xl border border-soil-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-leaf-500 to-leaf-700 flex items-center justify-center text-white shadow-md shadow-leaf-600/20">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    {s.icon}
                  </svg>
                </div>
                <span className="text-4xl font-extrabold text-soil-100 select-none">0{s.step}</span>
              </div>
              <h3 className="font-bold text-soil-800 mb-1.5">{s.title}</h3>
              <p className="text-sm text-soil-500 leading-relaxed">{s.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════ FEATURES ═══════════ */}
      <section className="relative bg-gradient-to-b from-white to-soil-50 border-y border-soil-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-soil-900 mb-3">
              Built for farmers, made for trust
            </h2>
            <p className="text-sm text-soil-500 max-w-xl mx-auto">
              Every feature is designed for rural Pakistan — Urdu first, zero paperwork, total privacy.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <FeatureCard
              color="leaf"
              icon={<path strokeLinecap="round" strokeLinejoin="round" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />}
              title="Satellite NDVI monitoring"
              description="Daily vegetation health index per field — no sensors, no drones, no visits needed."
            />
            <FeatureCard
              color="harvest"
              icon={<path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />}
              title="Automatic damage alerts"
              description="AI detects drought stress from NDVI decline and fires an alert the same day."
            />
            <FeatureCard
              color="leaf"
              icon={<path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />}
              title="Instant relief disbursement"
              description="Confirmed damage triggers automatic PKR 45,000 relief — recorded against your CNIC for audit."
            />
            <FeatureCard
              color="leaf"
              icon={<path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z" />}
              title="Unlimited fields per account"
              description="Farm in three districts? Add every parcel — each monitored separately on one dashboard."
            />
            <FeatureCard
              color="harvest"
              icon={<path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />}
              title="Urdu SMS notifications"
              description="آپ کی فصل کو نقصان پہنچا ہے — alerts arrive in Urdu directly on your mobile."
            />
            <FeatureCard
              color="leaf"
              icon={<path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />}
              title="Private by design"
              description="Your CNIC, phone, and fields are visible only to you — no other farmer can see your data."
            />
          </div>
        </div>
      </section>

      {/* ═══════════ CROPS STRIP ═══════════ */}
      <section className="relative py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-soil-400 mb-6">
            Supporting Pakistan's major crops
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {['Wheat', 'Rice', 'Cotton', 'Sugarcane'].map((crop) => (
              <span
                key={crop}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-soil-200 shadow-sm text-sm font-semibold text-soil-700 hover:border-leaf-300 hover:text-leaf-700 transition-colors"
              >
                <span className="w-2 h-2 rounded-full bg-leaf-500" />
                {crop}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ CTA BAND ═══════════ */}
      <section className="relative pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-leaf-800 via-leaf-700 to-leaf-800 px-6 sm:px-12 py-12 text-center text-white shadow-xl shadow-leaf-900/20">
            <div className="absolute -top-24 -right-24 w-72 h-72 bg-leaf-500/20 rounded-full blur-3xl" />
            <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-harvest-500/10 rounded-full blur-3xl" />

            <h2 className="relative text-2xl sm:text-3xl font-extrabold mb-3">
              Ready to guard your crops?
            </h2>
            <p className="relative text-white/70 max-w-lg mx-auto mb-8 text-sm leading-relaxed">
              Create your free account, add your fields, and let the satellite
              watch work. It takes less than two minutes.
            </p>
            <div className="relative flex flex-col sm:flex-row items-center justify-center gap-4">
              {user ? (
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-leaf-800 rounded-xl font-bold shadow-lg hover:bg-leaf-50 transition-all active:scale-[0.97]"
                >
                  Open My Dashboard
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              ) : (
                <>
                  <Link
                    to="/signup"
                    className="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-leaf-800 rounded-xl font-bold shadow-lg hover:bg-leaf-50 transition-all active:scale-[0.97]"
                  >
                    Create Free Account
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 px-6 py-3.5 border-2 border-white/30 hover:border-white/60 rounded-xl font-medium transition-all"
                  >
                    I already have an account
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════ FOOTER ═══════════ */}
      <footer className="relative border-t border-soil-200 bg-white py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-soil-400">
          <span>CropGuard AI · Satellite Crop Health Monitoring · Hackathon Prototype</span>
          <span>Made with care for Pakistan's farmers</span>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description, color = 'leaf' }) {
  const colorStyles =
    color === 'harvest'
      ? 'bg-harvest-50 border-harvest-200 text-harvest-600'
      : 'bg-leaf-50 border-leaf-200 text-leaf-600';

  return (
    <div className="bg-white rounded-xl border border-soil-200 p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
      <div className={`w-11 h-11 rounded-lg border flex items-center justify-center mb-4 ${colorStyles}`}>
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          {icon}
        </svg>
      </div>
      <h3 className="font-bold text-soil-800 mb-2">{title}</h3>
      <p className="text-sm text-soil-500 leading-relaxed">{description}</p>
    </div>
  );
}
