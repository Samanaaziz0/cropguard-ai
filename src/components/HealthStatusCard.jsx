import { currentFieldStatus, registeredField } from '../data/mockData';

export default function HealthStatusCard({ field = registeredField, status = currentFieldStatus }) {
  const { ndvi, isDamaged, reliefAmount } = status;

  const ndviPercentage = (ndvi * 100).toFixed(1);

  const getBarColor = () => {
    if (ndvi >= 0.6) return 'bg-leaf-500';
    if (ndvi >= 0.4) return 'bg-harvest-500';
    return 'bg-danger-500';
  };

  return (
    <div className="bg-white rounded-xl shadow-md border border-soil-200 p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-soil-700 uppercase tracking-wide">
          Crop Health Status
        </h3>
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
          isDamaged
            ? 'bg-danger-100 text-danger-700 glow-danger'
            : 'bg-leaf-100 text-leaf-700'
        }`}>
          <span className={`w-2 h-2 rounded-full ${isDamaged ? 'bg-danger-500' : 'bg-leaf-500'}`} />
          {isDamaged ? 'DAMAGED' : 'HEALTHY'}
        </span>
      </div>

      {/* NDVI value */}
      <div className="mb-4">
        <div className="flex items-baseline gap-2 mb-1">
          <span className="text-3xl font-bold text-soil-900">{ndvi.toFixed(3)}</span>
          <span className="text-sm text-soil-500">NDVI</span>
        </div>
        <p className="text-xs text-soil-500 mb-2">
          Normalized Difference Vegetation Index
        </p>

        {/* Progress bar */}
        <div className="w-full h-2.5 bg-soil-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${getBarColor()}`}
            style={{ width: `${ndviPercentage}%` }}
          />
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-[10px] text-soil-400">0 (bare soil)</span>
          <span className="text-[10px] text-soil-400">1 (dense vegetation)</span>
        </div>
      </div>

      {/* Field info */}
      <div className="border-t border-soil-100 pt-3 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-soil-500">Crop</span>
          <span className="font-medium text-soil-800">{field.cropType}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-soil-500">Field Area</span>
          <span className="font-medium text-soil-800">{field.areaHectares} hectares</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-soil-500">Location</span>
          <span className="font-medium text-soil-800">{field.location.name}</span>
        </div>
        {isDamaged ? (
          <div className="flex justify-between text-sm">
            <span className="text-soil-500">Relief Approved</span>
            <span className="font-bold text-leaf-700">{reliefAmount}</span>
          </div>
        ) : (
          <div className="flex justify-between text-sm">
            <span className="text-soil-500">Automatic Relief</span>
            <span className="font-medium text-soil-800">
              {reliefAmount} <span className="text-[10px] text-soil-400">on damage</span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
