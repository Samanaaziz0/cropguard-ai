/**
 * Mock data for CropGuard AI
 *
 * Two 30-day stories (mirroring the backend generator):
 *  'healthy' — a stable, well-watered field. NDVI stays in the healthy
 *    band (~0.65-0.82), rain falls regularly. "Not damaged yet."
 *  'drought' — the field starts healthy (days 1-14), then a severe drought
 *    hits (days 15-24) with no rainfall and declining NDVI. By day ~23
 *    damage is detected and relief is triggered.
 */

// Generate last 30 days of data for a given scenario
// (also used by the browser-local backend on the deployed demo site)
export const generateStory = (scenario = 'healthy') => {
  const data = [];
  const today = new Date();

  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const day = 30 - i; // day 1 = 30 days ago, day 30 = today

    let ndvi, rainfall, temperature;

    if (scenario === 'healthy') {
      // ── Stable field: rain every few days, steady vegetation ──
      ndvi = 0.74 + Math.sin(day * 0.35) * 0.05 + (Math.random() - 0.5) * 0.02;
      rainfall = Math.random() < 0.4 ? Math.random() * 10 + 2 : Math.random() * 1.2;
      temperature = 30 + Math.random() * 4;
    } else {
      // ── Drought story: healthy 1-14, decline 15-24, damaged floor 25-30 ──
      if (day <= 14) {
        ndvi = 0.75 + Math.sin(day * 0.4) * 0.04 + (Math.random() - 0.5) * 0.02;
      } else if (day <= 24) {
        const declineFactor = (day - 14) / 10; // 0 to 1
        ndvi = 0.75 - declineFactor * 0.42 + (Math.random() - 0.5) * 0.02;
      } else {
        ndvi = 0.30 + Math.sin(day * 0.3) * 0.03 + (Math.random() - 0.5) * 0.01;
      }

      // Rainfall: normal 1-12, dry spell 13-26, light recovery 27-30
      if (day <= 12) {
        rainfall = Math.random() < 0.5 ? Math.random() * 12 + 2 : 0;
      } else if (day <= 26) {
        rainfall = Math.random() < 0.85 ? 0 : Math.random() * 1.5;
      } else {
        rainfall = Math.random() * 4 + 0.5;
      }

      // Temperature: gradual increase during drought
      if (day <= 14) {
        temperature = 32 + Math.random() * 3;
      } else if (day <= 24) {
        temperature = 35 + (day - 14) * 0.5 + Math.random() * 2;
      } else {
        temperature = 38 + Math.random() * 3;
      }
    }

    ndvi = Math.max(0, Math.min(1, ndvi));

    data.push({
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      ndvi: parseFloat(ndvi.toFixed(3)),
      rainfall: parseFloat(rainfall.toFixed(1)),
      temperature: parseFloat(temperature.toFixed(1)),
      day,
    });
  }
  return data;
};

// Default demo data — a HEALTHY field ("not damaged yet")
export const historicalData = generateStory('healthy');

// Current field status (derived from latest data point)
export const currentFieldStatus = {
  ndvi: historicalData[historicalData.length - 1].ndvi,
  isDamaged: false,
  damageDetectedDate: null,
  reliefTriggered: false,
  // Coverage promise: disbursed automatically IF damage is ever detected
  reliefAmount: 'PKR 45,000',
};

// Registered field info
export const registeredField = {
  id: 'field-001',
  farmerName: 'Muhammad Ali',
  cnic: '35202-1234567-1',
  phoneNumber: '+923001234567',
  cropType: 'Wheat',
  plantingDate: '2026-06-15',
  location: {
    lat: 31.5204,
    lng: 74.3587,
    name: 'Near Lahore, Punjab',
  },
  areaHectares: 4.2,
};

// Urdu notification message
export const urduNotification = {
  message: 'آپ کی فصل کو نقصان پہنچا ہے۔ رقم بھیج دی گئی ہے۔',
  translation: 'Your crop has been damaged. Relief has been sent.',
};

// Crop options for registration form
export const cropOptions = [
  { value: 'wheat', label: 'Wheat' },
  { value: 'rice', label: 'Rice' },
  { value: 'cotton', label: 'Cotton' },
  { value: 'sugarcane', label: 'Sugarcane' },
];

// ── Mock recommendations (same shape the backend returns) ──
const MOCK_PREVENTION_RECS = [
  {
    severity: 'info',
    title: 'Moisture status good',
    detail: 'Rainfall averaged 4.2 mm/day over the last week — no irrigation needed right now. Re-check after the next satellite pass.',
  },
  {
    severity: 'warning',
    title: 'Heat-stress watch',
    detail: 'Temperature is trending toward 36°C. Above 38°C, wheat yield can drop — consider light evening irrigation to cool the canopy.',
  },
  {
    severity: 'info',
    title: 'Wheat — grain filling',
    detail: 'Apply irrigation at tillering and grain-filling stages; scout for rust disease during humid spells.',
  },
];

const MOCK_RECOVERY_RECS = [
  {
    severity: 'action',
    title: 'Replant with a drought-tolerant variety',
    detail: 'For Wheat, use certified seed (e.g. Akbar-19 or Dharabi-11). Best replanting window opens after the next significant rainfall.',
  },
  {
    severity: 'warning',
    title: 'Do not replant into dry soil',
    detail: 'Wait for at least 20–25 mm of accumulated rainfall. Replanting now risks losing the new seed batch as well.',
  },
  {
    severity: 'info',
    title: 'Soil recovery plan',
    detail: 'Apply organic mulch to reduce evaporation, avoid deep tilling until moisture returns, and get a soil test before the next fertilizer application.',
  },
];

// A registration made while the backend was offline (deployed demo site) —
// stored in the visitor's browser by the registration form.
function getLocalField() {
  try {
    const raw = localStorage.getItem('cropguard-local-field');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Build the same payload shape the backend returns, from local mock data.
 * Used as a fallback when the API is unreachable so the demo never breaks.
 * Pass scenario='drought' to preview the damage story locally.
 * If the visitor registered a field while offline, THEIR field is shown
 * instead of the sample farm.
 */
export function buildMockPayload(scenario = 'healthy') {
  const local = getLocalField();
  const field = local
    ? {
        ...registeredField,
        ...local,
        location: { ...registeredField.location, ...local.location },
      }
    : registeredField;

  const history = generateStory(scenario);
  const latest = history[history.length - 1];

  if (scenario === 'drought') {
    return {
      field,
      history,
      status: {
        ndvi: latest.ndvi,
        isDamaged: true,
        damageDetectedDate: new Date(
          Date.now() - 7 * 86400000
        ).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        reliefTriggered: true,
        reliefAmount: 'PKR 45,000',
      },
      recommendations: MOCK_RECOVERY_RECS,
      alert: {
        messageUr: urduNotification.message,
        messageEn: urduNotification.translation,
        reliefAmount: 'PKR 45,000',
        smsStatus: 'simulated',
        smsTo: field.phoneNumber,
      },
    };
  }

  return {
    field,
    history,
    status: {
      ndvi: latest.ndvi,
      isDamaged: false,
      damageDetectedDate: null,
      reliefTriggered: false,
      reliefAmount: 'PKR 45,000',
    },
    recommendations: MOCK_PREVENTION_RECS,
    alert: null,
  };
}
