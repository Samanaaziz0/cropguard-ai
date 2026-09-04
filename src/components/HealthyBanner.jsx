import { currentFieldStatus } from '../data/mockData';

/**
 * Green banner shown when the field is NOT damaged.
 * Carries the coverage promise: "if damage is ever detected in the future,
 * relief will be sent automatically" — in English and Urdu.
 */
export default function HealthyBanner({ status = currentFieldStatus }) {
  const { isDamaged, reliefAmount } = status;
  if (isDamaged) return null;

  return (
    <div className="animate-slide-down">
      <div className="relative bg-gradient-to-r from-leaf-700 via-leaf-600 to-leaf-700 rounded-xl shadow-lg overflow-hidden">
        {/* Animated shimmer */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse" />

        <div className="relative px-5 py-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              {/* Shield-check icon */}
              <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div>
                <h3 className="text-white font-bold text-base">
                  Your Crop Is Healthy — Not Damaged Yet
                </h3>
                <p className="text-white/80 text-sm">
                  Live satellite monitoring is active — no damage detected so far.
                </p>
              </div>
            </div>

            {/* Coverage promise */}
            <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-lg px-4 py-2.5 flex-shrink-0">
              <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
                <svg className="w-5 h-5 text-leaf-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="text-white font-bold text-sm">If Damage Occurs</p>
                <p className="text-white/80 text-xs">{reliefAmount} sent automatically</p>
              </div>
            </div>
          </div>

          {/* Urdu promise line */}
          <p
            className="mt-3 text-white/75 text-sm text-right"
            dir="rtl"
            lang="ur"
            style={{ fontFamily: "'Noto Nastaliq Urdu', 'Jameel Noori Nastaleeq', serif" }}
          >
            آپ کی فصل ابھی صحت مند ہے — مستقبل میں نقصان کی صورت میں امداد خودکار بھیج دی جائے گی۔
          </p>
        </div>
      </div>
    </div>
  );
}
