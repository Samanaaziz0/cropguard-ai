// +923001234567 → 0300 1234567 (local display format)
function formatPhone(phone) {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('92') && digits.length === 12) {
    return `0${digits.slice(2, 5)} ${digits.slice(5)}`;
  }
  return phone;
}

export default function FarmerRecordCard({ field }) {
  if (!field?.farmerName) return null;

  return (
    <div className="bg-white rounded-xl shadow-md border border-soil-200 p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-soil-700 uppercase tracking-wide">
          Farmer Record
        </h3>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-leaf-50 text-leaf-700 border border-leaf-200">
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Verified
        </span>
      </div>

      {/* Farmer identity */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-11 h-11 rounded-full bg-leaf-100 border border-leaf-200 flex items-center justify-center flex-shrink-0">
          <span className="text-base font-bold text-leaf-700">
            {field.farmerName.split(' ').map((w) => w[0]).slice(0, 2).join('')}
          </span>
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-soil-900 truncate">{field.farmerName}</p>
          <p className="text-xs text-soil-400">Registered beneficiary</p>
        </div>
      </div>

      {/* Details */}
      <div className="space-y-2.5 text-sm">
        <div className="flex items-center gap-2.5">
          <svg className="w-4 h-4 text-soil-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 13a2 2 0 100-4 2 2 0 000 4zm0 0c-1.306 0-2.417.835-2.83 2" />
          </svg>
          <span className="text-soil-500 w-12 flex-shrink-0">CNIC</span>
          <span className="font-medium text-soil-800 font-mono text-xs sm:text-sm">{field.cnic}</span>
        </div>
        <div className="flex items-center gap-2.5">
          <svg className="w-4 h-4 text-soil-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
          </svg>
          <span className="text-soil-500 w-12 flex-shrink-0">Phone</span>
          <span className="font-medium text-soil-800">{formatPhone(field.phoneNumber)}</span>
        </div>
      </div>

      <p className="mt-4 pt-3 border-t border-soil-100 text-[10px] text-soil-400 leading-relaxed">
        Relief is disbursed against this verified identity record — CNIC and mobile number are stored
        with every claim for audit.
      </p>
    </div>
  );
}
