// Converts GPS coordinates into a human-readable place name using
// OpenStreetMap's Nominatim service (free, no API key required).
// Usage policy: https://operations.osmfoundation.org/policies/nominatim/
// (max 1 request/second - fine here since it only runs on a button click)

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/reverse';

// Builds a short, readable name like "Bandra West, Mumbai, Maharashtra"
export const formatAddress = (address = {}) => {
    const area =
        address.suburb ||
        address.neighbourhood ||
        address.quarter ||
        address.village ||
        address.hamlet;

    const city =
        address.city ||
        address.town ||
        address.municipality ||
        address.city_district ||
        address.county ||
        address.state_district;

    const parts = [area, city, address.state].filter(Boolean);

    // Drop consecutive duplicates (e.g. "Mumbai, Mumbai")
    const unique = parts.filter((p, i) => p !== parts[i - 1]);
    return unique.join(', ');
};

// Returns a place name string, or null if it could not be determined.
export const reverseGeocode = async (latitude, longitude, signal) => {
    try {
        const params = new URLSearchParams({
            format: 'jsonv2',
            lat: String(latitude),
            lon: String(longitude),
            zoom: '16',            // neighbourhood-level detail
            addressdetails: '1',
            'accept-language': 'en',
        });

        const res = await fetch(`${NOMINATIM_URL}?${params.toString()}`, {
            signal,
            headers: { Accept: 'application/json' },
        });
        if (!res.ok) return null;

        const data = await res.json();
        const name = formatAddress(data.address);

        // Fall back to the first chunks of the full display name
        if (!name && data.display_name) {
            return data.display_name.split(',').slice(0, 3).join(',').trim();
        }
        return name || null;
    } catch (err) {
        if (err.name === 'AbortError') throw err;
        console.error('Reverse geocoding failed:', err);
        return null;
    }
};