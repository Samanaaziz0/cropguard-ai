import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import { registeredField, currentFieldStatus } from '../data/mockData';

// Custom marker icons
const createIcon = (color, isPulsing = false) => {
  const size = 14;
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size * 2.5}" height="${size * 2.5}" viewBox="0 0 ${size * 2.5} ${size * 2.5}">
      ${isPulsing ? `<circle cx="${size * 1.25}" cy="${size * 1.25}" r="${size * 1.1}" fill="${color}" opacity="0.2">
        <animate attributeName="r" from="${size * 0.8}" to="${size * 1.2}" dur="1.5s" repeatCount="indefinite"/>
        <animate attributeName="opacity" from="0.4" to="0" dur="1.5s" repeatCount="indefinite"/>
      </circle>` : ''}
      <circle cx="${size * 1.25}" cy="${size * 1.25}" r="${size * 0.7}" fill="${color}" stroke="white" stroke-width="2.5"/>
    </svg>
  `;
  return L.divIcon({
    html: svg,
    className: 'custom-marker',
    iconSize: [size * 2.5, size * 2.5],
    iconAnchor: [size * 1.25, size * 1.25],
    popupAnchor: [0, -(size * 0.8)],
  });
};

export default function FieldMap({ field = registeredField, status = currentFieldStatus }) {
  const { lat, lng, name } = field.location;
  const isDamaged = status.isDamaged;
  const markerColor = isDamaged ? '#ef4444' : '#349c34';

  return (
    <div className="relative h-full min-h-[300px] rounded-xl overflow-hidden shadow-md border border-soil-200">
      <MapContainer
        center={[lat, lng]}
        zoom={13}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Circle
          center={[lat, lng]}
          radius={800}
          pathOptions={{
            color: isDamaged ? '#ef4444' : '#349c34',
            fillColor: isDamaged ? '#fca5a5' : '#b8e6b8',
            fillOpacity: 0.15,
            weight: 2,
            dashArray: '6 4',
          }}
        />
        <Marker position={[lat, lng]} icon={createIcon(markerColor, isDamaged)}>
          <Popup>
            <div className="text-center">
              <p className="font-semibold text-sm">{name}</p>
              <p className="text-xs text-gray-500">{field.cropType} Field</p>
              <p className={`text-xs font-bold mt-1 ${isDamaged ? 'text-red-600' : 'text-green-600'}`}>
                {isDamaged ? '⚠ Damage Detected' : '✓ Healthy'}
              </p>
            </div>
          </Popup>
        </Marker>
      </MapContainer>

      {/* Map overlay label */}
      <div className="absolute top-3 left-3 z-[1000] bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-lg shadow-sm border border-soil-100">
        <p className="text-xs font-medium text-soil-700">
          {isDamaged ? (
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-danger-500" />
              Field Zone — Damaged
            </span>
          ) : (
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-leaf-500" />
              Field Zone — Healthy
            </span>
          )}
        </p>
      </div>
    </div>
  );
}
