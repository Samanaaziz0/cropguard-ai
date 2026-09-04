import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import MapSearchBar from '../components/MapSearchBar';
import { cropOptions } from '../data/mockData';
import { detectDroughtZone } from '../../shared/droughtZones.js';
import { useAuth } from '../auth/AuthContext';
import store from '../services/store';

// Custom pin icon
const pinIcon = L.divIcon({
  html: `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 32 40">
    <path d="M16 0C7.16 0 0 7.16 0 16c0 12 16 24 16 24s16-12 16-24C32 7.16 24.84 0 16 0z" fill="#349c34" stroke="white" stroke-width="2"/>
    <circle cx="16" cy="14" r="5" fill="white"/>
  </svg>`,
  className: 'custom-pin',
  iconSize: [32, 40],
  iconAnchor: [16, 40],
  popupAnchor: [0, -40],
});

// Map click handler component
function MapClickHandler({ onLocationSelect }) {
  useMapEvents({
    click(e) {
      onLocationSelect({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

// +923001234567 → 0300 1234567 (readable display)
function formatPhone(phone) {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('92') && digits.length === 12) {
    return `0${digits.slice(2, 5)} ${digits.slice(5)}`;
  }
  return phone;
}

// 3520212345671 → 35202-1234567-1 (readable display)
function formatCnicDisplay(cnic) {
  const digits = String(cnic || '').replace(/\D/g, '');
  if (digits.length !== 13) return cnic || '';
  return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
}

export default function FieldRegistration() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [location, setLocation] = useState(null);
  const [cropType, setCropType] = useState('');
  const [plantingDate, setPlantingDate] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [smsInfo, setSmsInfo] = useState(null); // { status, to } from the backend
  const [submitError, setSubmitError] = useState(null);
  const [fieldCount, setFieldCount] = useState(null); // fields already on this account

  // How many fields this account already monitors (for the "Field #N" chip)
  useEffect(() => {
    let cancelled = false;
    store
      .getFields()
      .then((fields) => {
        if (!cancelled) setFieldCount(fields.length);
      })
      .catch(() => {
        /* count is decorative only */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLocationSelect = useCallback((coords) => {
    setLocation(coords);
  }, []);

  // Region-based crop story: is the pinned location inside a drought-prone zone?
  const zone = location ? detectDroughtZone(location) : null;

  const isFormValid = Boolean(location && cropType && plantingDate);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isFormValid || submitted) return;
    setSubmitted(true);
    setSubmitError(null);

    // Farmer identity comes from the logged-in account — only the field
    // details are sent. The new field is saved under this account and is
    // visible to nobody else.
    try {
      const payload = await store.addField({
        cropType,
        plantingDate,
        location: {
          lat: location.lat,
          lng: location.lng,
          name: location.name || null,
        },
      });
      if (payload?.field?.id) {
        // Open the dashboard with this field pre-selected
        localStorage.setItem('cropguard-field-id', payload.field.id);
      }
      if (payload?.registrationSms) {
        setSmsInfo(payload.registrationSms);
      }
      setTimeout(() => navigate('/dashboard'), 1600);
    } catch (err) {
      setSubmitted(false);
      setSubmitError(err.message || 'Could not add the field — please try again.');
    }
  };

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8 flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-leaf-500 to-leaf-700 flex items-center justify-center text-white shadow-md shadow-leaf-600/25 flex-shrink-0">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-soil-900">Add a New Field</h1>
            {fieldCount !== null && (
              <span className="text-[10px] font-semibold uppercase tracking-wide text-leaf-700 bg-leaf-50 border border-leaf-200 rounded-full px-2.5 py-1">
                Field #{fieldCount + 1} on your account
              </span>
            )}
          </div>
          <p className="text-sm text-soil-500 mt-1 max-w-2xl">
            Search for your location or click the map to drop a pin, then pick the crop. Every field you add is monitored separately — and only you can see it.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Map — 3 columns */}
        <div className="lg:col-span-3">
          <div className="h-[340px] sm:h-[450px] rounded-xl overflow-hidden shadow-md border border-soil-200">
            <MapContainer
              center={[31.5204, 74.3587]}
              zoom={6}
              style={{ height: '100%', width: '100%' }}
              scrollWheelZoom={true}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <MapSearchBar onLocationFound={handleLocationSelect} />
              <MapClickHandler onLocationSelect={handleLocationSelect} />
              {location && (
                <Marker position={[location.lat, location.lng]} icon={pinIcon} />
              )}
            </MapContainer>
          </div>

          {location && (
            <div className="mt-3 flex items-center gap-2 text-sm text-soil-600">
              <svg className="w-4 h-4 text-leaf-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>
                {location.name && (
                  <>
                    Pin placed at <strong>{location.name}</strong> ·{' '}
                  </>
                )}
                <strong>{location.lat.toFixed(4)}</strong>, <strong>{location.lng.toFixed(4)}</strong>
              </span>
            </div>
          )}

          {/* Drought-prone zone detected at the pinned location */}
          {zone && (
            <div className="mt-3 flex items-start gap-2.5 rounded-xl bg-harvest-50 border border-harvest-200 px-4 py-3 animate-fade-in-up">
              <svg className="w-5 h-5 text-harvest-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <p className="text-xs text-harvest-800 leading-relaxed">
                <strong>Drought-prone zone: {zone.name} ({zone.region}).</strong> Satellite history for this
                area shows a drought event — this field will open with <strong>damage already detected</strong>,
                PKR 45,000 relief approved and an Urdu SMS dispatched. Pin outside the drought belts for a
                healthy "not damaged yet" field.
              </p>
            </div>
          )}

          {/* Demo tip — makes the region-based behaviour easy to discover */}
          {!zone && (
            <p className="mt-3 text-[11px] text-soil-400 leading-relaxed">
              Tip: fields pinned in a drought-prone area — Thar (Sindh), Cholistan (Punjab), Kharan or
              Quetta (Balochistan), D.I. Khan — open with damage detected and instant relief.
              Try searching <span className="font-medium text-soil-500">"Mithi"</span> or <span className="font-medium text-soil-500">"Yazman"</span>.
            </p>
          )}
        </div>

        {/* Form — 2 columns */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md border border-soil-200 p-5 sm:p-6 space-y-5">
            <h2 className="text-lg font-semibold text-soil-800">Field Details</h2>

            {/* ── Account this field belongs to (read-only) ── */}
            <div className="rounded-xl border border-leaf-200 bg-gradient-to-br from-leaf-50 to-white p-4">
              <div className="flex items-center gap-2 mb-3">
                <svg className="w-4 h-4 text-leaf-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <h3 className="text-sm font-semibold text-soil-700">Registered Account</h3>
                <span className="ml-auto text-[10px] uppercase tracking-wide text-leaf-700 bg-leaf-100 border border-leaf-200 rounded-full px-2 py-0.5">
                  Auto-attached
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-leaf-600 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                  {user?.farmerName?.split(' ').map((w) => w[0]).slice(0, 2).join('') || '?'}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-soil-800 truncate">{user?.farmerName}</p>
                  <p className="text-xs text-soil-500">
                    {formatCnicDisplay(user?.cnic)} · {formatPhone(user?.phoneNumber)}
                  </p>
                </div>
              </div>

              <p className="text-[11px] text-soil-400 mt-2.5 leading-relaxed">
                SMS alerts and relief go to this number. Your identity is saved once with your account — no need to retype it for any field.
              </p>
            </div>

            {/* Crop type */}
            <div>
              <label htmlFor="cropType" className="block text-sm font-medium text-soil-700 mb-1.5">
                Crop Type
              </label>
              <select
                id="cropType"
                value={cropType}
                onChange={(e) => setCropType(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-soil-200 rounded-lg bg-soil-50 text-soil-800 text-sm focus:outline-none focus:ring-2 focus:ring-leaf-400 focus:border-leaf-400 transition-colors appearance-none cursor-pointer"
              >
                <option value="" disabled>Select a crop...</option>
                {cropOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Planting date */}
            <div>
              <label htmlFor="plantingDate" className="block text-sm font-medium text-soil-700 mb-1.5">
                Planting Date
              </label>
              <input
                type="date"
                id="plantingDate"
                value={plantingDate}
                max={today}
                onChange={(e) => setPlantingDate(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-soil-200 rounded-lg bg-soil-50 text-soil-800 text-sm focus:outline-none focus:ring-2 focus:ring-leaf-400 focus:border-leaf-400 transition-colors"
              />
            </div>

            {/* Field location hint */}
            <div>
              <label className="block text-sm font-medium text-soil-700 mb-1.5">
                Field Location
              </label>
              <div className={`w-full px-3.5 py-2.5 border rounded-lg text-sm ${
                location
                  ? zone
                    ? 'border-harvest-300 bg-harvest-50 text-harvest-800'
                    : 'border-leaf-300 bg-leaf-50 text-leaf-700'
                  : 'border-soil-200 bg-soil-50 text-soil-400'
              }`}>
                {location
                  ? `${location.name ? `${location.name} · ` : ''}${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}${zone ? ` · ${zone.name} (drought zone)` : ''}`
                  : 'Search a place or click the map to drop a pin'}
              </div>
            </div>

            {/* Submission error */}
            {submitError && (
              <div className="rounded-lg bg-danger-50 border border-danger-200 px-3.5 py-2.5 text-xs text-danger-700 leading-relaxed">
                {submitError}
              </div>
            )}

            {/* Submit button */}
            <button
              type="submit"
              disabled={!isFormValid || submitted}
              className={`w-full py-3 rounded-lg text-sm font-semibold transition-all duration-300 ${
                submitted
                  ? 'bg-leaf-600 text-white'
                  : isFormValid
                  ? 'bg-leaf-600 hover:bg-leaf-700 text-white shadow-md hover:shadow-lg active:scale-[0.98]'
                  : 'bg-soil-200 text-soil-400 cursor-not-allowed'
              }`}
            >
              {submitted ? (
                smsInfo ? (
                  <span className="flex flex-col items-center gap-1 animate-fade-in-up">
                    <span className="flex items-center justify-center gap-2">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                      Field Added — Monitoring Started
                    </span>
                    <span className="text-[10px] font-normal text-white/80">
                      {smsInfo.status === 'failed'
                        ? `SMS to ${formatPhone(smsInfo.to)} failed — check server logs`
                        : smsInfo.status === 'sent'
                        ? `Confirmation SMS sent to ${formatPhone(smsInfo.to)}`
                        : `Confirmation SMS dispatched to ${formatPhone(smsInfo.to)}`}
                    </span>
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Adding Field...
                  </span>
                )
              ) : (
                'Start Monitoring This Field'
              )}
            </button>
          </form>

          {/* Helper text */}
          <p className="mt-4 text-xs text-soil-400 text-center">
            Add as many fields as you farm — each gets its own monitoring, alerts and relief tracking.
          </p>
        </div>
      </div>
    </div>
  );
}
