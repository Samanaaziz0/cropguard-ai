import Field from '../models/Field.js';
import HealthData from '../models/HealthData.js';
import Alert from '../models/Alert.js';
import { generateHealthStory, DAMAGE_THRESHOLD, RELIEF_AMOUNT } from './dataGenerator.js';
import { buildRecommendations } from './recommendationService.js';
import { sendSms } from './smsService.js';

const URDU_MESSAGE = 'آپ کی فصل کو نقصان پہنچا ہے۔ رقم بھیج دی گئی ہے۔';
const ENGLISH_MESSAGE = 'Your crop has been damaged. Relief has been sent.';

const SMS_TEXT = `CropGuard AI: ${URDU_MESSAGE} Relief ${RELIEF_AMOUNT} disbursed.`;

const fmtShort = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const fmtLong = (d) => d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

// 3520212345671 → 35202-1234567-1
const formatCnic = (digits) =>
  digits && digits.length === 13
    ? `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`
    : digits || null;

// GeoJSON [lng, lat] → API-friendly { lat, lng }
const formatField = (f) => ({
  id: f._id,
  farmerName: f.farmerName,
  cnic: formatCnic(f.cnic),
  phoneNumber: f.phoneNumber,
  cropType: f.cropType,
  plantingDate: f.plantingDate,
  location: {
    lat: f.location.coordinates[1],
    lng: f.location.coordinates[0],
    name: f.location.name,
  },
  areaHectares: f.areaHectares,
  status: f.status,
});

/**
 * Build the full dashboard payload for a field.
 * Generates 30 days of health data if none exists, runs damage
 * detection, and creates a damage alert + relief record when NDVI
 * drops below the threshold.
 */
export async function buildDashboard(field) {
  let historyDocs = await HealthData.find({ field: field._id }).sort({ date: 1 });

  if (historyDocs.length === 0) {
    // Fresh field → generate its 30-day story. New fields default to the
    // 'healthy' scenario: "not damaged yet". Damage only appears when the
    // story actually contains it (scenario = 'drought').
    const story = generateHealthStory(Date.now(), 30, field.scenario || 'healthy');
    historyDocs = await HealthData.insertMany(
      story.map((d) => ({ ...d, field: field._id }))
    );
  }

  // ── Damage detection: first day NDVI falls below threshold ──
  const damagePoint = historyDocs.find((d) => d.ndvi < DAMAGE_THRESHOLD);
  let alert = await Alert.findOne({ field: field._id }).sort({ createdAt: -1 });

  if (damagePoint && field.status !== 'damaged') {
    field.status = 'damaged';
    await field.save();
  }

  if (damagePoint && !alert) {
    alert = await Alert.create({
      field: field._id,
      type: 'damage_detected',
      messageUr: URDU_MESSAGE,
      messageEn: ENGLISH_MESSAGE,
      reliefAmount: RELIEF_AMOUNT,
      reliefTriggered: true,
      detectedAt: damagePoint.date,
    });

    // ── Notify the farmer by SMS ──
    const sms = await sendSms(field.phoneNumber, SMS_TEXT);
    alert.smsStatus = sms.status;
    alert.smsTo = field.phoneNumber;
    alert.smsSentAt = new Date();
    await alert.save();
  }

  const latest = historyDocs[historyDocs.length - 1];
  const isDamaged = field.status === 'damaged';

  return {
    field: formatField(field),
    history: historyDocs.map((d) => ({
      date: fmtShort(d.date),
      ndvi: d.ndvi,
      rainfall: d.rainfall,
      temperature: d.temperature,
    })),
    status: {
      ndvi: latest.ndvi,
      isDamaged,
      damageDetectedDate: damagePoint ? fmtLong(damagePoint.date) : null,
      reliefTriggered: alert ? alert.reliefTriggered : false,
      // When the field is healthy this is the COVERAGE PROMISE — the amount
      // that will be disbursed automatically if damage is ever detected.
      reliefAmount: alert ? alert.reliefAmount : RELIEF_AMOUNT,
    },
    // "Future recommendations to stop damage in future": prevention plan
    // for healthy fields, recovery plan for damaged ones.
    recommendations: buildRecommendations(field, historyDocs, isDamaged),
    alert: alert
      ? {
          id: alert._id,
          messageUr: alert.messageUr,
          messageEn: alert.messageEn,
          reliefAmount: alert.reliefAmount,
          detectedAt: alert.detectedAt,
          isRead: alert.isRead,
          smsStatus: alert.smsStatus,
          smsTo: alert.smsTo,
        }
      : null,
  };
}

/**
 * Wipe a field's generated data and rebuild its 30-day story.
 *  scenario = 'healthy' → reset to "not damaged yet" (demo reset)
 *  scenario = 'drought' → replay a drought event; buildDashboard will then
 *               detect the damage and fire alert + relief + SMS live.
 */
export async function regenerateStory(field, scenario = 'healthy') {
  await HealthData.deleteMany({ field: field._id });
  await Alert.deleteMany({ field: field._id });
  field.status = 'healthy';
  field.scenario = scenario;
  await field.save();
  return buildDashboard(field);
}

export { formatField };
