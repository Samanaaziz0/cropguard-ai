/**
 * "Future Recommendations" — the prevention / recovery advice panel.
 *
 * Healthy fields → prevention plan ("stop damage before it happens"):
 * irrigation scheduling, heat-stress watch, early-stress inspection,
 * crop-specific care.
 * Damaged fields → recovery plan: replanting, soil recovery, relief use.
 *
 * Recommendations come from the backend recommendationService (or mock
 * fallback): { severity: 'info' | 'warning' | 'action', title, detail }
 */

const SEVERITY_CONFIG = {
  action: {
    label: 'Act Now',
    chip: 'bg-danger-100 text-danger-700',
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  },
  warning: {
    label: 'Watch',
    chip: 'bg-harvest-100 text-harvest-700',
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
      </svg>
    ),
  },
  info: {
    label: 'Good Practice',
    chip: 'bg-leaf-100 text-leaf-700',
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
      </svg>
    ),
  },
};

export default function RecommendationsCard({ recommendations = [], isDamaged = false }) {
  if (!recommendations || recommendations.length === 0) return null;

  return (
    <div className="bg-white rounded-xl shadow-md border border-soil-200 overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-soil-100 flex items-center gap-3 flex-wrap">
        <div className="w-9 h-9 rounded-lg bg-harvest-50 border border-harvest-200 flex items-center justify-center flex-shrink-0">
          <svg className="w-5 h-5 text-harvest-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
        </div>
        <div>
          <h3 className="text-sm font-bold text-soil-900">
            {isDamaged ? 'Recovery Recommendations' : 'Future Recommendations'}
          </h3>
          <p className="text-xs text-soil-500 mt-0.5">
            {isDamaged
              ? 'Steps to restore the field and use the relief effectively'
              : 'Prevention plan — stop damage before it happens'}
          </p>
        </div>
      </div>

      {/* Recommendation list */}
      <ul className="divide-y divide-soil-100">
        {recommendations.map((rec, i) => {
          const config = SEVERITY_CONFIG[rec.severity] || SEVERITY_CONFIG.info;
          return (
            <li key={i} className="px-5 py-4 flex items-start gap-3">
              <div className={`flex items-center justify-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wide flex-shrink-0 ${config.chip}`}>
                {config.icon}
                <span className="hidden sm:inline">{config.label}</span>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-soil-800">{rec.title}</p>
                <p className="text-xs text-soil-500 mt-0.5 leading-relaxed">{rec.detail}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
