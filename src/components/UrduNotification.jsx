import { useState, useEffect } from 'react';
import { urduNotification, currentFieldStatus } from '../data/mockData';

export default function UrduNotification({ alert = null, status = currentFieldStatus }) {
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const messageUr = alert?.messageUr ?? urduNotification.message;
  const messageEn = alert?.messageEn ?? urduNotification.translation;
  const reliefAmount = alert?.reliefAmount ?? status.reliefAmount;
  const smsStatus = alert?.smsStatus ?? 'simulated';
  const smsTo = alert?.smsTo ?? null;

  // +923001234567 → 0300 1234567
  const formatPhone = (phone) => {
    if (!phone) return null;
    const digits = phone.replace(/\D/g, '');
    if (digits.startsWith('92') && digits.length === 12) {
      return `0${digits.slice(2, 5)} ${digits.slice(5)}`;
    }
    return phone;
  };

  const smsLabel = {
    sent: 'SMS sent',
    simulated: 'SMS dispatched (demo)',
    failed: 'SMS failed',
    pending: 'SMS sending…',
  }[smsStatus] ?? 'SMS';

  const smsColor =
    smsStatus === 'sent'
      ? 'bg-leaf-500/25 text-white'
      : smsStatus === 'failed'
      ? 'bg-danger-500/25 text-white'
      : 'bg-white/15 text-white/80';

  useEffect(() => {
    if (status.isDamaged) {
      // Delay appearance so it feels like a sequential flow after the alert banner
      const timer = setTimeout(() => setShow(true), 2200);
      return () => clearTimeout(timer);
    }
    // Field reset to healthy → hide the notification until damage returns
    setShow(false);
    return undefined;
  }, [status.isDamaged]);

  // A brand-new alert (e.g. after re-running the drought simulation)
  // re-appears even if the previous one was dismissed
  useEffect(() => {
    if (alert?.id) {
      setShow(false);
      setDismissed(false);
    }
  }, [alert?.id]);

  if (!show || dismissed) return null;

  return (
    <div className="animate-fade-in-up">
      <div className="relative bg-gradient-to-br from-leaf-700 via-leaf-600 to-leaf-800 rounded-xl shadow-lg overflow-hidden border border-leaf-500/30">
        {/* Decorative pattern */}
        <div className="absolute inset-0 opacity-5">
          <svg width="100%" height="100%">
            <pattern id="islamic-pattern" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M20 0 L40 20 L20 40 L0 20 Z" fill="none" stroke="white" strokeWidth="0.5"/>
              <circle cx="20" cy="20" r="8" fill="none" stroke="white" strokeWidth="0.5"/>
            </pattern>
            <rect width="100%" height="100%" fill="url(#islamic-pattern)"/>
          </svg>
        </div>

        <div className="relative px-5 py-5">
          {/* Dismiss button */}
          <button
            onClick={() => setDismissed(true)}
            className="absolute top-3 right-3 text-white/50 hover:text-white transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Badge */}
          <div className="flex items-center flex-wrap gap-2 mb-3">
            <span className="bg-white/20 text-white text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full">
              Notification
            </span>
            <span className="text-white/60 text-[10px]">اطلاع نامہ</span>
            {smsTo && (
              <span className={`ml-auto inline-flex items-center gap-1.5 text-[10px] font-semibold px-2.5 py-1 rounded-full ${smsColor}`}>
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
                {smsLabel} → {formatPhone(smsTo)}
              </span>
            )}
          </div>

          {/* Urdu message */}
          <p
            className="text-white text-xl font-semibold leading-relaxed mb-2"
            dir="rtl"
            lang="ur"
            style={{ fontFamily: "'Noto Nastaliq Urdu', 'Jameel Noori Nastaleeq', serif" }}
          >
            {messageUr}
          </p>

          {/* English translation */}
          <p className="text-white/70 text-sm italic">
            "{messageEn}"
          </p>

          {/* Action info */}
          <div className="mt-4 flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-harvest-400 flex items-center justify-center">
              <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <span className="text-white/80 text-xs">
              Relief amount: <span className="font-bold text-harvest-300">{reliefAmount}</span> has been disbursed
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
