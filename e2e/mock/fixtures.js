/**
 * Deterministic ApiNearbyPlace-shaped payloads for the E2E mock.
 * Keep fields aligned with src/data/helpers/mapApiNearbyPlace.ts.
 */

const place = (overrides = {}) => ({
  googlePlaceId: 'e2e-place-1',
  name: 'E2E Cafe Central',
  address: 'Rua E2E, 100 — São Paulo',
  photo: '',
  photoReference: '',
  rating: 4.5,
  userRatingsTotal: 42,
  distanceFromUserLocation: '0.3 km',
  isSaved: false,
  ...overrides,
});

const recommendation = (overrides = {}) => ({
  googlePlaceId: 'e2e-rec-1',
  name: 'E2E Spot Recomendado',
  address: 'Av. E2E, 200 — São Paulo',
  photo: '',
  photoReference: '',
  rating: 4.8,
  userRatingsTotal: 18,
  distanceFromUserLocation: '0.5 km',
  ...overrides,
});

module.exports = {
  places: [place()],
  recommendations: [recommendation()],
  searchResults: [
    place({
      googlePlaceId: 'e2e-search-1',
      name: 'E2E Search Result',
      address: 'Praça E2E, 1 — São Paulo',
      distanceFromUserLocation: '0.2 km',
    }),
  ],
};
