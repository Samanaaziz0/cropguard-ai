/**
 * Pakistan's documented drought-prone zones (shared by the Express backend
 * and the browser-local fallback backend).
 *
 * Region-based crop stories: a field pinned inside one of these zones
 * starts with a drought event in its satellite history — damage detection,
 * relief and the Urdu SMS fire the moment it is registered. Fields anywhere
 * else start "Not Damaged Yet" until damage is actually detected.
 *
 * Zone centres/radii approximate the affected districts and are tuned for
 * the demo (a click inside the circle counts).
 */
export const DROUGHT_ZONES = [
  { name: 'Thar Desert', region: 'Sindh', lat: 25.0, lng: 70.3, radiusKm: 160 },
  { name: 'Cholistan Desert', region: 'Punjab', lat: 28.6, lng: 72.0, radiusKm: 130 },
  { name: 'Kharan Desert', region: 'Balochistan', lat: 28.3, lng: 65.5, radiusKm: 200 },
  { name: 'Quetta Highlands', region: 'Balochistan', lat: 29.9, lng: 66.9, radiusKm: 150 },
  { name: 'D.I. Khan Arid Belt', region: 'Khyber Pakhtunkhwa', lat: 31.8, lng: 70.9, radiusKm: 100 },
];

// Great-circle distance between two lat/lng points, in kilometres
export function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * If the given { lat, lng } falls inside a drought-prone zone, return that
 * zone (with the distance from its centre). Otherwise return null.
 */
export function detectDroughtZone({ lat, lng } = {}) {
  if (lat == null || lng == null) return null;
  for (const zone of DROUGHT_ZONES) {
    const distanceKm = haversineKm(lat, lng, zone.lat, zone.lng);
    if (distanceKm <= zone.radiusKm) return { ...zone, distanceKm };
  }
  return null;
}
