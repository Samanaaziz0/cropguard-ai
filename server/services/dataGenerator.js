/**
 * Mock data generator — simulates satellite NDVI / weather readings.
 *
 * Scenarios:
 *  - 'healthy': a stable, well-watered field. NDVI stays in the healthy
 *    band (~0.65-0.82), rain falls regularly. No damage is ever detected —
 *    the dashboard shows "not damaged yet" with prevention advice.
 *  - 'drought': the field starts healthy (days 1-14), then a drought hits
 *    (days 15-24, no rainfall, rising temperature, NDVI decline). By
 *    day ~23 NDVI crosses the damage threshold → alert + relief + SMS.
 *
 * Uses a seeded PRNG so a field's story is stable across restarts.
 */

export const DAMAGE_THRESHOLD = 0.4;
export const RELIEF_AMOUNT = 'PKR 45,000';

// Deterministic PRNG (mulberry32)
function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateHealthStory(seedValue = Date.now(), days = 30, scenario = 'healthy') {
  const rand = mulberry32(seedValue);
  const data = [];
  const today = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const day = days - i;

    let ndvi, rainfall, temperature;

    if (scenario === 'healthy') {
      // ── Stable field: rain every few days, steady vegetation ──
      ndvi = 0.74 + Math.sin(day * 0.35) * 0.05 + (rand() - 0.5) * 0.02;
      rainfall = rand() < 0.4 ? rand() * 10 + 2 : rand() * 1.2;
      temperature = 30 + rand() * 4;
    } else {
      // ── Drought story: healthy 1-14, decline 15-24, damaged floor 25-30 ──
      if (day <= 14) {
        ndvi = 0.75 + Math.sin(day * 0.4) * 0.04 + (rand() - 0.5) * 0.02;
      } else if (day <= 24) {
        const decline = (day - 14) / 10;
        ndvi = 0.75 - decline * 0.42 + (rand() - 0.5) * 0.02;
      } else {
        ndvi = 0.3 + Math.sin(day * 0.3) * 0.03 + (rand() - 0.5) * 0.01;
      }

      // Rainfall: normal 1-12, dry spell 13-26, light recovery 27-30
      if (day <= 12) {
        rainfall = rand() < 0.5 ? rand() * 12 + 2 : 0;
      } else if (day <= 26) {
        rainfall = rand() < 0.85 ? 0 : rand() * 1.5;
      } else {
        rainfall = rand() * 4 + 0.5;
      }

      // Temperature: rises through the drought
      if (day <= 14) {
        temperature = 32 + rand() * 3;
      } else if (day <= 24) {
        temperature = 35 + (day - 14) * 0.5 + rand() * 2;
      } else {
        temperature = 38 + rand() * 3;
      }
    }

    ndvi = Math.max(0, Math.min(1, ndvi));

    data.push({
      date,
      ndvi: parseFloat(ndvi.toFixed(3)),
      rainfall: parseFloat(rainfall.toFixed(1)),
      temperature: parseFloat(temperature.toFixed(1)),
    });
  }
  return data;
}
