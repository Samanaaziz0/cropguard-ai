import { useState, useRef, useEffect } from 'react';
import { useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

/**
 * Search bar overlay for Leaflet maps.
 * Uses the free Nominatim (OpenStreetMap) geocoding API to look up places,
 * then flies the map to the selected result and notifies the parent.
 */
export default function MapSearchBar({ onLocationFound }) {
  const map = useMap();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const debounceRef = useRef(null);
  const skipNextSearchRef = useRef(false);
  const searchRef = useRef(null);
  const inputRef = useRef(null);

  // Keep clicks on the search bar from reaching the map underneath
  useEffect(() => {
    if (searchRef.current) {
      L.DomEvent.disableClickPropagation(searchRef.current);
    }
  }, []);

  // Close the dropdown whenever the map itself is clicked
  useMapEvents({
    click: () => setShowDropdown(false),
  });

  // Debounced Nominatim lookup (fires 450ms after typing stops)
  useEffect(() => {
    if (skipNextSearchRef.current) {
      skipNextSearchRef.current = false;
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);

    const trimmed = query.trim();
    if (trimmed.length < 3) {
      setResults([]);
      setShowDropdown(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&limit=5&accept-language=en&q=${encodeURIComponent(trimmed)}`
        );
        if (res.ok) {
          const data = await res.json();
          setResults(data);
          setShowDropdown(true);
        }
      } catch (err) {
        console.warn('Location search failed:', err);
      } finally {
        setLoading(false);
      }
    }, 450);

    return () => clearTimeout(debounceRef.current);
  }, [query]);

  const handleSelect = (result) => {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);
    const shortName = result.display_name.split(',').slice(0, 2).join(', ').trim();

    map.flyTo([lat, lng], 14);
    onLocationFound({ lat, lng, name: shortName });

    // Update the input with the chosen place without re-triggering a search
    skipNextSearchRef.current = true;
    setQuery(shortName);
    setShowDropdown(false);
    inputRef.current?.blur();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && results.length > 0) {
      handleSelect(results[0]);
    } else if (e.key === 'Escape') {
      setShowDropdown(false);
    }
  };

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setShowDropdown(false);
    inputRef.current?.focus();
  };

  return (
    <div
      ref={searchRef}
      className="absolute top-3 left-1/2 -translate-x-1/2 z-[1100] w-[340px] max-w-[calc(100%-24px)]"
    >
      {/* Input */}
      <div className="relative">
        <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
          <svg className="w-4 h-4 text-soil-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => results.length > 0 && setShowDropdown(true)}
          placeholder="Search a place (e.g. Lahore, Punjab)"
          className="w-full pl-9 pr-9 py-2.5 rounded-lg border border-soil-200 bg-white shadow-md text-sm text-soil-800 placeholder-soil-400 focus:outline-none focus:ring-2 focus:ring-leaf-400 focus:border-leaf-400"
        />
        {/* Loading spinner / clear button */}
        <div className="absolute inset-y-0 right-3 flex items-center">
          {loading ? (
            <svg className="w-4 h-4 animate-spin text-leaf-500" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          ) : (
            query && (
              <button
                type="button"
                onClick={handleClear}
                className="text-soil-300 hover:text-soil-500 transition-colors"
                aria-label="Clear search"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )
          )}
        </div>
      </div>

      {/* Results dropdown */}
      {showDropdown && (
        <div className="mt-1.5 bg-white rounded-lg shadow-xl border border-soil-200 overflow-hidden animate-fade-in-up">
          {results.length === 0 ? (
            <p className="px-4 py-3 text-sm text-soil-400">
              {loading ? 'Searching…' : 'No locations found — try a different name'}
            </p>
          ) : (
            <ul className="max-h-56 overflow-auto">
              {results.map((r) => (
                <li key={r.place_id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(r)}
                    className="w-full text-left px-4 py-2.5 hover:bg-leaf-50 transition-colors border-b border-soil-100 last:border-b-0"
                  >
                    <p className="text-sm font-medium text-soil-800 truncate">
                      {r.display_name.split(',')[0]}
                      {r.type && (
                        <span className="ml-2 text-[10px] uppercase tracking-wide text-leaf-600 bg-leaf-50 rounded-full px-1.5 py-0.5 align-middle">
                          {r.type}
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-soil-400 truncate">{r.display_name}</p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
