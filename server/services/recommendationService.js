/**
 * Recommendation engine — "future recommendations to stop damage in future".
 *
 * Derives advice from the field's actual data (recent rainfall, NDVI trend,
 * temperature, crop type, growth stage):
 *  - Healthy fields get PREVENTION advice (irrigation scheduling, heat-stress
 *    watch, early-stress inspection, crop-specific care).
 *  - Damaged fields get RECOVERY advice (replanting, soil recovery, relief
 *    utilization) — plus, when the field sits in one of Pakistan's
 *    documented drought-prone zones, a regional context card.
 *
 * Each recommendation: { severity: 'info' | 'warning' | 'action', title, detail }
 */
import { detectDroughtZone } from '../../shared/droughtZones.js';

const CROP_TIPS = {
  Wheat: 'Apply irrigation at tillering and grain-filling stages; scout for rust disease during humid spells.',
  Rice: 'Maintain 5–7 cm standing water; monitor for stem borer during warm weeks.',
  Cotton: 'Avoid water stress during boll formation; monitor for whitefly and mealybug.',
  Sugarcane: 'Complete earthing-up before the monsoon; apply urea in split doses for steady growth.',
};

const DROUGHT_VARIETIES = {
  Wheat: 'e.g. Akbar-19 or Dharabi-11',
  Rice: 'e.g. IR64 drought-tolerant line or short-duration basmati',
  Cotton: 'e.g. CIM-616 drought-tolerant variety',
  Sugarcane: 'e.g. CPF-249 or SPSG-79',
};

// Rough growth-stage estimate from days since planting
function growthStage(cropType, days) {
  const stages = {
    Wheat: [[35, 'germination / tillering'], [80, 'stem elongation / heading'], [120, 'grain filling'], [999, 'maturity — plan harvest']],
    Rice: [[30, 'nursery / transplanting'], [60, 'tillering'], [95, 'panicle initiation'], [999, 'grain filling / maturity']],
    Cotton: [[40, 'squaring'], [90, 'flowering / boll formation'], [150, 'boll opening'], [999, 'picking stage']],
    Sugarcane: [[90, 'tillering'], [180, 'grand growth'], [300, 'maturation'], [999, 'harvest window']],
  };
  const bands = stages[cropType] || stages.Wheat;
  for (const [limit, label] of bands) {
    if (days <= limit) return label;
  }
  return 'maturity';
}

export function buildRecommendations(field, history, isDamaged) {
  const recs = [];
  if (!history || history.length === 0) return recs;

  const latest = history[history.length - 1];
  const last7 = history.slice(-7);
  const avgRain7 = last7.reduce((s, d) => s + d.rainfall, 0) / 7;
  const ndviTrend = last7[last7.length - 1].ndvi - last7[0].ndvi;
  const daysSincePlanting = Math.floor(
    (Date.now() - new Date(field.plantingDate).getTime()) / 86400000
  );
  const stage = growthStage(field.cropType, Math.max(0, daysSincePlanting));

  if (isDamaged) {
    // ── Regional context: why this field was hit ──
    const coords = field.location?.coordinates;
    const zone = coords
      ? detectDroughtZone({ lat: coords[1], lng: coords[0] })
      : null;
    if (zone) {
      recs.push({
        severity: 'info',
        title: `Field lies in the ${zone.name} drought belt`,
        detail: `${zone.name} (${zone.region}) is a chronically drought-affected region — this parcel is ~${Math.round(zone.distanceKm)} km from its centre. Long-term protection here means rainwater harvesting, drought-tolerant seed and supplemental irrigation.`,
      });
    }

    // ── Recovery plan after confirmed damage ──
    recs.push({
      severity: 'action',
      title: `Replant with a drought-tolerant variety`,
      detail: `For ${field.cropType}, use certified seed (${DROUGHT_VARIETIES[field.cropType] || 'consult your local agriculture office'}). Best replanting window opens after the next significant rainfall.`,
    });
    recs.push({
      severity: 'warning',
      title: 'Do not replant into dry soil',
      detail: 'Wait for at least 20–25 mm of accumulated rainfall. Replanting now risks losing the new seed batch as well.',
    });
    recs.push({
      severity: 'info',
      title: 'Soil recovery plan',
      detail: 'Apply organic mulch to reduce evaporation, avoid deep tilling until moisture returns, and get a soil test before the next fertilizer application.',
    });
    recs.push({
      severity: 'info',
      title: 'Use relief wisely',
      detail: `The ${field.areaHectares} ha parcel qualifies for relief disbursement — allocate it to certified seed and basal fertilizer for the replanting.`,
    });
  } else {
    // ── Prevention plan: stop damage before it happens ──
    if (avgRain7 < 2.5) {
      recs.push({
        severity: 'warning',
        title: 'Irrigation advisory',
        detail: `Only ${avgRain7.toFixed(1)} mm rain in the last 7 days. Schedule irrigation within the next 3–5 days to keep the crop out of stress.`,
      });
    } else {
      recs.push({
        severity: 'info',
        title: 'Moisture status good',
        detail: `Rainfall averaged ${avgRain7.toFixed(1)} mm/day over the last week — no irrigation needed right now. Re-check after the next satellite pass.`,
      });
    }

    if (latest.temperature >= 36) {
      recs.push({
        severity: 'warning',
        title: 'Heat-stress watch',
        detail: `Temperature is at ${latest.temperature}°C. Above 38°C, ${field.cropType.toLowerCase()} yield can drop — consider light evening irrigation to cool the canopy.`,
      });
    }

    if (ndviTrend <= -0.04) {
      recs.push({
        severity: 'warning',
        title: 'Early stress signature detected',
        detail: `NDVI slipped ${Math.abs(ndviTrend).toFixed(3)} over the past week. Inspect the field for pest or water stress now — early action prevents a damage event.`,
      });
    } else {
      recs.push({
        severity: 'info',
        title: 'Crop condition stable',
        detail: `Vegetation index is steady in the healthy band. Continue routine 5-day monitoring; damage alerts and relief will trigger automatically if NDVI ever crosses the critical threshold.`,
      });
    }

    recs.push({
      severity: 'info',
      title: `${field.cropType} — ${stage}`,
      detail: CROP_TIPS[field.cropType] || CROP_TIPS.Wheat,
    });
  }

  return recs;
}
