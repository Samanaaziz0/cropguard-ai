/**
 * Browser-local backend — powers the deployed demo site when the Express
 * server is unreachable. Mirrors the real API surface (accounts, fields,
 * dashboards, drought simulation) on top of localStorage so visitors get
 * the complete experience: signup, login, multiple fields, private data.
 *
 * Everything lives in the visitor's own browser — one person can never
 * see another person's fields there either.
 *
 * NOTE: passwords are stored in the visitor's own localStorage in plain
 * text. That is acceptable ONLY because this is a demo fallback — real
 * password hashing happens on the actual backend.
 */
import { generateStory } from '../data/mockData';
import { detectDroughtZone } from '../../shared/droughtZones.js';

const USERS_KEY = 'cg-demo-users';
const SESSION_KEY = 'cg-demo-session';
const FIELDS_PREFIX = 'cg-demo-fields-';
const RELIEF = 'PKR 45,000';

const URDU_DAMAGE = 'آپ کی فصل کو نقصان پہنچا ہے۔ رقم بھیج دی گئی ہے۔';
const EN_DAMAGE = 'Your crop has been damaged. Relief has been sent.';
const URDU_REGISTERED = 'آپ کا علاقہ رجسٹر ہو گیا ہے۔ Your field location is registered — crop monitoring has started.';

class LocalError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

// ── storage helpers ──────────────────────────────────────────
function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function readUsers() {
  return readJSON(USERS_KEY, []);
}
function sessionUserId() {
  return localStorage.getItem(SESSION_KEY);
}
function readFields(userId) {
  return readJSON(FIELDS_PREFIX + userId, []);
}
function writeFields(userId, fields) {
  writeJSON(FIELDS_PREFIX + userId, fields);
}

// ── normalization / validation (mirrors the backend) ─────────
function toE164(raw) {
  const digits = String(raw || '').replace(/[\s\-()]/g, '').replace(/^\+/, '');
  if (/^92[0-9]{10}$/.test(digits)) return `+${digits}`;
  if (/^0[0-9]{10}$/.test(digits)) return `+92${digits.slice(1)}`;
  if (/^3[0-9]{9}$/.test(digits)) return `+92${digits}`;
  return null;
}

function formatCnicDigits(digits) {
  return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
}

function formatUser(u) {
  return {
    id: u.id,
    farmerName: u.farmerName,
    cnic: u.cnic,
    phoneNumber: u.phoneNumber,
    createdAt: u.createdAt,
  };
}

function formatField(f) {
  return {
    id: f.id,
    farmerName: f.farmerName,
    cnic: formatCnicDigits(f.cnic),
    phoneNumber: f.phoneNumber,
    cropType: f.cropType,
    plantingDate: f.plantingDate,
    location: f.location,
    areaHectares: f.areaHectares,
    status: f.scenario === 'drought' ? 'damaged' : 'healthy',
  };
}

// ── local recommendations (crop-aware) ───────────────────────
const CROP_TIPS = {
  Wheat: 'Apply irrigation at tillering and grain-filling stages; scout for rust disease during humid spells.',
  Rice: 'Maintain 5–7 cm standing water; monitor for stem borer during warm weeks.',
  Cotton: 'Avoid water stress during boll formation; monitor for whitefly and mealybug.',
  Sugarcane: 'Complete earthing-up before the monsoon; apply urea in split doses for steady growth.',
};
const DROUGHT_VARIETIES = {
  Wheat: 'e.g. Akbar-19 or Dharabi-11',
  Rice: 'e.g. IR64 drought-tolerant line',
  Cotton: 'e.g. CIM-616',
  Sugarcane: 'e.g. CPF-249 or SPSG-79',
};

function preventionRecs(crop) {
  return [
    {
      severity: 'info',
      title: 'Moisture status good',
      detail: 'Rainfall averaged 4.2 mm/day over the last week — no irrigation needed right now. Re-check after the next satellite pass.',
    },
    {
      severity: 'warning',
      title: 'Heat-stress watch',
      detail: `Temperature is trending toward 36°C. Above 38°C, ${crop.toLowerCase()} yield can drop — consider light evening irrigation to cool the canopy.`,
    },
    { severity: 'info', title: `${crop} care`, detail: CROP_TIPS[crop] || CROP_TIPS.Wheat },
  ];
}

function recoveryRecs(crop, areaHectares) {
  return [
    {
      severity: 'action',
      title: 'Replant with a drought-tolerant variety',
      detail: `For ${crop}, use certified seed (${DROUGHT_VARIETIES[crop] || 'consult your local agriculture office'}). Best replanting window opens after the next significant rainfall.`,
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
    {
      severity: 'info',
      title: 'Use relief wisely',
      detail: `The ${areaHectares} ha parcel qualifies for relief disbursement — allocate it to certified seed and basal fertilizer for the replanting.`,
    },
  ];
}

// ── dashboard builder (mirrors the backend payload) ──────────
function buildLocalDashboard(field) {
  const history = generateStory(field.scenario || 'healthy');
  const latest = history[history.length - 1];

  if (field.scenario === 'drought') {
    // Regional context when the field sits in a documented drought zone
    const zone = detectDroughtZone(field.location);
    const recs = recoveryRecs(field.cropType, field.areaHectares);
    if (zone) {
      recs.unshift({
        severity: 'info',
        title: `Field lies in the ${zone.name} drought belt`,
        detail: `${zone.name} (${zone.region}) is a chronically drought-affected region — this parcel is ~${Math.round(zone.distanceKm)} km from its centre. Long-term protection here means rainwater harvesting, drought-tolerant seed and supplemental irrigation.`,
      });
    }
    return {
      field: formatField(field),
      history,
      status: {
        ndvi: latest.ndvi,
        isDamaged: true,
        damageDetectedDate: new Date(Date.now() - 7 * 86400000).toLocaleDateString('en-US', {
          month: 'long', day: 'numeric', year: 'numeric',
        }),
        reliefTriggered: true,
        reliefAmount: RELIEF,
      },
      recommendations: recs,
      alert: {
        messageUr: URDU_DAMAGE,
        messageEn: EN_DAMAGE,
        reliefAmount: RELIEF,
        smsStatus: 'simulated',
        smsTo: field.phoneNumber,
      },
    };
  }

  return {
    field: formatField(field),
    history,
    status: {
      ndvi: latest.ndvi,
      isDamaged: false,
      damageDetectedDate: null,
      reliefTriggered: false,
      reliefAmount: RELIEF,
    },
    recommendations: preventionRecs(field.cropType),
    alert: null,
  };
}

function requireSession() {
  const userId = sessionUserId();
  if (!userId) throw new LocalError('Session expired — please log in again', 401);
  const user = readUsers().find((u) => u.id === userId);
  if (!user) throw new LocalError('Account not found', 401);
  return user;
}

// ── demo account pre-seed (so the deployed link is instantly explorable) ──
export function seedDemoAccount() {
  const users = readUsers();
  if (users.length > 0) return;
  const demo = {
    id: 'demo-user',
    farmerName: 'Muhammad Ali',
    cnic: '3520212345671',
    phoneNumber: '+923001234567',
    password: 'demo1234',
    createdAt: new Date().toISOString(),
  };
  users.push(demo);
  writeJSON(USERS_KEY, users);
  const plantingDate = new Date(Date.now() - 80 * 86400000).toISOString();
  writeFields(demo.id, [
    {
      id: 'demo-field-1',
      farmerName: demo.farmerName,
      cnic: demo.cnic,
      phoneNumber: demo.phoneNumber,
      cropType: 'Wheat',
      plantingDate,
      location: { lat: 31.5204, lng: 74.3587, name: 'Near Lahore, Punjab' },
      areaHectares: 4.2,
      scenario: 'healthy',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'demo-field-2',
      farmerName: demo.farmerName,
      cnic: demo.cnic,
      phoneNumber: demo.phoneNumber,
      cropType: 'Cotton',
      plantingDate,
      location: { lat: 30.1968, lng: 71.4715, name: 'Near Multan, Punjab' },
      areaHectares: 6.8,
      scenario: 'healthy',
      createdAt: new Date().toISOString(),
    },
  ]);
}

// ── public local API ─────────────────────────────────────────
export const local = {
  signup({ farmerName, cnic, phoneNumber, password }) {
    seedDemoAccount();
    if (!farmerName || farmerName.trim().length < 3) {
      throw new LocalError('Please enter your full name (at least 3 characters)');
    }
    const cnicDigits = String(cnic || '').replace(/\D/g, '');
    if (cnicDigits.length !== 13) {
      throw new LocalError('CNIC must be exactly 13 digits (e.g. 35202-1234567-1)');
    }
    const phone = toE164(phoneNumber);
    if (!phone) {
      throw new LocalError('Enter a valid Pakistani mobile number (e.g. 0300 1234567 or +923001234567)');
    }
    if (!password || String(password).length < 6) {
      throw new LocalError('Password must be at least 6 characters');
    }
    const users = readUsers();
    if (users.some((u) => u.cnic === cnicDigits)) {
      throw new LocalError('An account with this CNIC already exists — try logging in instead', 409);
    }
    const user = {
      id: `u-${Date.now()}`,
      farmerName: farmerName.trim(),
      cnic: cnicDigits,
      phoneNumber: phone,
      password: String(password),
      createdAt: new Date().toISOString(),
    };
    users.push(user);
    writeJSON(USERS_KEY, users);
    localStorage.setItem(SESSION_KEY, user.id);
    return { user: formatUser(user), token: 'local' };
  },

  login({ cnic, password }) {
    seedDemoAccount();
    const cnicDigits = String(cnic || '').replace(/\D/g, '');
    const user = readUsers().find((u) => u.cnic === cnicDigits);
    if (!user) throw new LocalError('No account found with this CNIC — create one first', 401);
    if (user.password !== String(password)) {
      throw new LocalError('Incorrect password — please try again', 401);
    }
    localStorage.setItem(SESSION_KEY, user.id);
    return { user: formatUser(user), token: 'local' };
  },

  logout() {
    localStorage.removeItem(SESSION_KEY);
  },

  me() {
    try {
      const user = requireSession();
      return { user: formatUser(user), fieldCount: readFields(user.id).length };
    } catch {
      return null;
    }
  },

  getFields() {
    const user = requireSession();
    return readFields(user.id)
      .slice()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((f) => {
        const latest = generateStory(f.scenario || 'healthy').slice(-1)[0];
        return { ...formatField(f), latestNdvi: latest.ndvi };
      });
  },

  getFieldDashboard(fieldId) {
    const user = requireSession();
    const field = readFields(user.id).find((f) => f.id === fieldId);
    if (!field) throw new LocalError('Field not found', 404);
    return buildLocalDashboard(field);
  },

  addField({ cropType, plantingDate, location, areaHectares }) {
    const user = requireSession();
    if (!cropType || !plantingDate || !location || location.lat == null || location.lng == null) {
      throw new LocalError('cropType, plantingDate and location are required');
    }
    const crop = cropType.charAt(0).toUpperCase() + cropType.slice(1).toLowerCase();
    // Region-based crop story — mirrors the backend: fields pinned inside a
    // documented drought-prone zone (Thar, Cholistan, Kharan, Quetta
    // highlands, D.I. Khan belt) open with a drought event, so damage
    // detection + relief + SMS fire on registration. Elsewhere: healthy.
    const zone = detectDroughtZone(location);
    const field = {
      id: `f-${Date.now()}`,
      farmerName: user.farmerName,
      cnic: user.cnic,
      phoneNumber: user.phoneNumber,
      cropType: crop,
      plantingDate,
      location,
      areaHectares: areaHectares != null ? areaHectares : 4.2,
      scenario: zone ? 'drought' : 'healthy',
      createdAt: new Date().toISOString(),
    };
    const fields = readFields(user.id);
    fields.push(field);
    writeFields(user.id, fields);
    console.log(`[SMS:simulated] To: ${user.phoneNumber}`);
    console.log(`[SMS:simulated] Body: CropGuard AI: ${URDU_REGISTERED}`);
    // Drought-zone field: damage detection fires on registration, so the
    // damage/relief SMS goes out immediately after the registration one.
    if (zone) {
      console.log(`[SMS:simulated] To: ${user.phoneNumber}`);
      console.log(`[SMS:simulated] Body: CropGuard AI: ${URDU_DAMAGE} Relief ${RELIEF} disbursed.`);
    }
    return {
      ...buildLocalDashboard(field),
      registrationSms: { status: 'simulated', to: user.phoneNumber },
    };
  },

  simulateDrought(fieldId) {
    const user = requireSession();
    const fields = readFields(user.id);
    const field = fields.find((f) => f.id === fieldId);
    if (!field) throw new LocalError('Field not found', 404);
    field.scenario = 'drought';
    writeFields(user.id, fields);
    console.log(`[SMS:simulated] To: ${user.phoneNumber}`);
    console.log(`[SMS:simulated] Body: CropGuard AI: ${URDU_DAMAGE} Relief ${RELIEF} disbursed.`);
    return buildLocalDashboard(field);
  },

  resetField(fieldId) {
    const user = requireSession();
    const fields = readFields(user.id);
    const field = fields.find((f) => f.id === fieldId);
    if (!field) throw new LocalError('Field not found', 404);
    field.scenario = 'healthy';
    writeFields(user.id, fields);
    return buildLocalDashboard(field);
  },

  deleteField(fieldId) {
    const user = requireSession();
    const fields = readFields(user.id);
    const next = fields.filter((f) => f.id !== fieldId);
    if (next.length === fields.length) throw new LocalError('Field not found', 404);
    writeFields(user.id, next);
    return { message: 'Field deleted' };
  },
};
