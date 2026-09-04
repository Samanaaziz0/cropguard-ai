import { useState, useEffect } from 'react';
import { currentFieldStatus } from '../data/mockData';

export default function DamageAlert({ status = currentFieldStatus }) {
  const [visible, setVisible] = useState(false);
  const { isDamaged, damageDetectedDate, reliefTriggered, reliefAmount } = status;

  useEffect(() => {
    if (isDamaged) {
      const timer = setTimeout(() => setVisible(true), 800);
      return () => clearTimeout(timer);
    }
    // Field reset to healthy → allow the slide-down animation on the next event
    setVisible(false);
    return undefined;
  }, [isDamaged]);

  if (!isDamaged || !visible) return null;

  return (
    <div className="animate-slide-down">
      <div className="relative bg-gradient-to-r from-danger-600 via-danger-500 to-harvest-500 rounded-xl shadow-lg overflow-hidden">
        {/* Animated shimmer */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse" />

        <div className="relative px-5 py-4 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            {/* Alert icon */}
            <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center flex-shrink-0">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <div>
              <h3 className="text-white font-bold text-base">
                Crop Damage Detected
              </h3>
              <p className="text-white/80 text-sm">
                {damageDetectedDate
                  ? `Damage identified on ${damageDetectedDate} — NDVI dropped below critical threshold`
                  : 'NDVI dropped below critical threshold'}
              </p>
            </div>
          </div>

          {/* Relief confirmation */}
          {reliefTriggered && (
            <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-lg px-4 py-2.5 flex-shrink-0">
              <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
                <svg className="w-5 h-5 text-leaf-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <p className="text-white font-bold text-sm">Relief Triggered</p>
                <p className="text-white/80 text-xs">{reliefAmount} approved</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
