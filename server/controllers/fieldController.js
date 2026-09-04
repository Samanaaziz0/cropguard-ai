import Field from '../models/Field.js';
import HealthData from '../models/HealthData.js';
import Alert from '../models/Alert.js';
import User from '../models/User.js';
import { buildDashboard, regenerateStory, formatField } from '../services/dashboardService.js';
import { sendSms } from '../services/smsService.js';
import { detectDroughtZone } from '../../shared/droughtZones.js';

// "Your location is registered" — sent right after a farmer adds a field
const REGISTRATION_SMS = 'CropGuard AI: آپ کا علاقہ رجسٹر ہو گیا ہے۔ Your field location is registered — crop monitoring has started.';

/**
 * Load a field that belongs to the authenticated account.
 * Someone else's field id is reported as a plain 404 (no existence leak).
 */
async function loadOwnedField(req, res) {
  const field = await Field.findById(req.params.id);
  if (!field || String(field.owner) !== String(req.user._id)) return null;
  return field;
}

// POST /api/fields — register a field for the logged-in account.
// Farmer identity comes from the account; only field details are posted.
export async function createField(req, res) {
  try {
    const { cropType, plantingDate, location, areaHectares } = req.body;

    if (!cropType || !plantingDate || !location || location.lat == null || location.lng == null) {
      return res.status(400).json({
        error: 'cropType, plantingDate and location (lat, lng) are required',
      });
    }

    const crop = cropType.charAt(0).toUpperCase() + cropType.slice(1).toLowerCase();
    const parsedDate = new Date(plantingDate);
    if (isNaN(parsedDate.getTime())) {
      return res.status(400).json({ error: 'plantingDate must be a valid date' });
    }

    // ── Region-based crop story ──
    // A field pinned inside one of Pakistan's documented drought-prone zones
    // (Thar, Cholistan, Kharan, Quetta highlands, D.I. Khan belt) opens with
    // a drought event in its satellite history — damage detection, relief
    // and the Urdu SMS fire the moment it is registered. Fields anywhere
    // else stay "Not Damaged Yet" until damage is actually detected.
    const zone = detectDroughtZone(location);

    const field = await Field.create({
      owner: req.user._id,
      farmerName: req.user.farmerName,
      cnic: req.user.cnic,
      phoneNumber: req.user.phoneNumber,
      cropType: crop,
      plantingDate: parsedDate,
      location: {
        type: 'Point',
        coordinates: [location.lng, location.lat], // GeoJSON order
        name: location.name || null,
      },
      ...(areaHectares != null ? { areaHectares } : {}),
      scenario: zone ? 'drought' : 'healthy',
    });

    // ── Registration confirmation SMS ("your location is registered") ──
    // A failed SMS never blocks the registration.
    let registrationSms;
    try {
      registrationSms = await sendSms(field.phoneNumber, REGISTRATION_SMS);
      field.registrationSmsStatus = registrationSms.status;
      await field.save();
    } catch (err) {
      console.warn('Registration SMS failed:', err.message);
      registrationSms = { status: 'failed' };
    }

    const payload = await buildDashboard(field);
    res.status(201).json({
      ...payload,
      registrationSms: { status: registrationSms.status, to: field.phoneNumber },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// GET /api/fields — ONLY the logged-in account's fields
export async function getFields(req, res) {
  try {
    const fields = await Field.find({ owner: req.user._id }).sort({ createdAt: -1 });
    const result = await Promise.all(
      fields.map(async (f) => {
        const latest = await HealthData.findOne({ field: f._id }).sort({ date: -1 });
        return { ...formatField(f), latestNdvi: latest ? latest.ndvi : null };
      })
    );
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// GET /api/fields/:id/dashboard — full dashboard payload (own fields only)
export async function getFieldDashboard(req, res) {
  try {
    const field = await loadOwnedField(req, res);
    if (!field) return res.status(404).json({ error: 'Field not found' });
    res.json(await buildDashboard(field));
  } catch (err) {
    if (err.name === 'CastError') return res.status(404).json({ error: 'Field not found' });
    res.status(500).json({ error: err.message });
  }
}

// POST /api/fields/:id/regenerate — reset a field to the healthy
// "not damaged yet" state (fresh 30-day healthy story, no alert)
export async function regenerateField(req, res) {
  try {
    const field = await loadOwnedField(req, res);
    if (!field) return res.status(404).json({ error: 'Field not found' });
    res.json(await regenerateStory(field, 'healthy'));
  } catch (err) {
    if (err.name === 'CastError') return res.status(404).json({ error: 'Field not found' });
    res.status(500).json({ error: err.message });
  }
}

// POST /api/fields/:id/simulate-drought — demo control: replay the field's
// story WITH a drought event. Damage detection then fires live → alert +
// relief record + SMS to the farmer.
export async function simulateDrought(req, res) {
  try {
    const field = await loadOwnedField(req, res);
    if (!field) return res.status(404).json({ error: 'Field not found' });
    res.json(await regenerateStory(field, 'drought'));
  } catch (err) {
    if (err.name === 'CastError') return res.status(404).json({ error: 'Field not found' });
    res.status(500).json({ error: err.message });
  }
}

// DELETE /api/fields/:id — remove a field and its data
export async function deleteField(req, res) {
  try {
    const field = await loadOwnedField(req, res);
    if (!field) return res.status(404).json({ error: 'Field not found' });
    await Field.findByIdAndDelete(field._id);
    await HealthData.deleteMany({ field: field._id });
    await Alert.deleteMany({ field: field._id });
    res.json({ message: 'Field deleted' });
  } catch (err) {
    if (err.name === 'CastError') return res.status(404).json({ error: 'Field not found' });
    res.status(500).json({ error: err.message });
  }
}

// POST /api/demo/reset — wipe everything (including accounts) and re-seed
// the demo account with two fields so the multi-field UI is visible.
export async function resetDemo(req, res) {
  try {
    await Promise.all([
      User.deleteMany({}),
      Field.deleteMany({}),
      HealthData.deleteMany({}),
      Alert.deleteMany({}),
    ]);
    const { seedDemoData } = await import('../seed.js');
    const payload = await seedDemoData(true);
    res.json({ message: 'Demo reset complete', ...payload });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
