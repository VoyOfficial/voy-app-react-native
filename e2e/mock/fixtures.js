/**
 * Deterministic ApiNearbyPlace-shaped payloads for the E2E mock.
 * Keep fields aligned with src/data/helpers/mapApiNearbyPlace.ts.
 * Each catalog has LIST_SIZE entries; list/search endpoints paginate with
 * PAGE_SIZE + nextPageToken so Maestro can prove loadMore append.
 *
 * Search also adapts to POST body `{ types, ordination }` so E2E can prove
 * filter / ordenação change the visible list.
 */

const LIST_SIZE = 20;
// First page must exceed SHORT_PAGE_ITEM_THRESHOLD (4) so hooks/CardList do
// NOT auto-prefetch — Maestro then proves scroll → onEndReached → append.
// ~4 ListCards fit the emulator viewport; 6 items make the list scrollable.
const PAGE_SIZE = 6;
const PAGE_2_TOKEN = 'e2e-page-2';

/** Labels mirror src/domain/enums/Filter.ts */
const FILTER_TYPES = [
  'Restaurantes',
  'Cafeteiras',
  'Entretenimento',
  'Hotéis',
  'Lazer',
  'Esporte',
  'Vida noturna',
];

/** Labels mirror src/domain/enums/Ordination.ts */
const ORDINATION = {
  MostRated: 'Mais avaliados',
  MostCommented: 'Mais comentados',
  Closer: 'Mais próximo',
};

const PLACE_NAMES = [
  'Cafe Central',
  'Bistro da Esquina',
  'Padaria Aurora',
  'Mercado Verde',
  'Livraria Horizonte',
  'Cinema Belas Artes',
  'Parque das Flores',
  'Museu da Cidade',
  'Bar do Lago',
  'Pizzaria Napoli',
  'Academia Pulse',
  'Spa Jardim',
  'Hotel Mirante',
  'Coworking Atlas',
  'Galeria Norte',
  'Sorveteria Polar',
  'Churrascaria Gaucha',
  'Templo Zen',
  'Arena Esportiva',
  'Mirante Paulista',
];

const REC_NAMES = [
  'Spot Recomendado',
  'Cantina Italiana',
  'Cafe Specialty',
  'Brunch Sunday',
  'Rooftop Sky',
  'Boteco Tradicional',
  'Sushi House',
  'Hamburgeria Smash',
  'Vinhos & Cia',
  'Doceria Doce Vida',
  'Teatro Municipal',
  'Sala de Jazz',
  'Clube Noturno',
  'Feira Orgânica',
  'Atelier Criativo',
  'Escadaria Cultural',
  'Pier Sunset',
  'Trilha Urbana',
  'Food Hall Central',
  'Observatorio Leste',
];

const SEARCH_NAMES = [
  'Search Result',
  'Cafe Busca 2',
  'Cafe Busca 3',
  'Cafe Express',
  'Cafe Literario',
  'Cafe Jardim',
  'Cafe Noturno',
  'Cafe Vintage',
  'Cafe Indie',
  'Cafe Colonial',
  'Cafe Minimal',
  'Cafe Gourmet',
  'Cafe Pet Friendly',
  'Cafe Cowork',
  'Cafe Rooftop',
  'Cafe Lago',
  'Cafe Centro',
  'Cafe Vila',
  'Cafe Pinheiros',
  'Cafe Consolacao',
];

const STREETS = [
  'Rua Augusta',
  'Av. Paulista',
  'Rua Oscar Freire',
  'Av. Faria Lima',
  'Rua da Consolacao',
  'Av. Reboucas',
  'Rua Haddock Lobo',
  'Av. Brigadeiro',
  'Rua Teodoro Sampaio',
  'Av. Santo Amaro',
  'Rua dos Pinheiros',
  'Av. 9 de Julho',
  'Rua Bela Cintra',
  'Av. Ipiranga',
  'Rua da Mooca',
  'Av. do Estado',
  'Rua Vergueiro',
  'Av. Sapopemba',
  'Rua Voluntarios',
  'Av. Cruzeiro do Sul',
];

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
  category: FILTER_TYPES[0],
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
  category: FILTER_TYPES[0],
  ...overrides,
});

const parseDistanceKm = (value) => {
  const match = String(value || '').match(/([\d.]+)/);
  return match ? Number(match[1]) : Number.POSITIVE_INFINITY;
};

const buildList = (names, idPrefix, factory) =>
  names.slice(0, LIST_SIZE).map((name, index) => {
    const n = index + 1;
    const distanceKm = (0.2 + index * 0.15).toFixed(1);
    const rating = Number((3.5 + (index % 15) * 0.1).toFixed(1));
    const reviews = 10 + index * 7;
    return factory({
      googlePlaceId: `${idPrefix}-${n}`,
      name: `E2E ${name}`,
      address: `${STREETS[index % STREETS.length]}, ${100 + n * 10} — São Paulo`,
      rating,
      userRatingsTotal: reviews,
      distanceFromUserLocation: `${distanceKm} km`,
      isSaved: index % 5 === 0,
      category: FILTER_TYPES[index % FILTER_TYPES.length],
    });
  });

const places = buildList(PLACE_NAMES, 'e2e-place', place);
const recommendations = buildList(REC_NAMES, 'e2e-rec', recommendation);
const searchResults = buildList(SEARCH_NAMES, 'e2e-search', place);

const allNearby = [...places, ...recommendations, ...searchResults];

const sortByOrdination = (items, ordination) => {
  const sorted = [...items];
  if (ordination === ORDINATION.MostCommented) {
    sorted.sort((a, b) => b.userRatingsTotal - a.userRatingsTotal);
    return sorted;
  }
  if (ordination === ORDINATION.Closer) {
    sorted.sort(
      (a, b) =>
        parseDistanceKm(a.distanceFromUserLocation) -
        parseDistanceKm(b.distanceFromUserLocation),
    );
    return sorted;
  }
  // Default / Mais avaliados
  sorted.sort((a, b) => b.rating - a.rating);
  return sorted;
};

/**
 * Token-based paging for NearbyPlacesResponse.
 * First page → PAGE_SIZE items + PAGE_2_TOKEN when more exist.
 * PAGE_2_TOKEN → remaining items, no further token.
 */
const paginate = (items, nextPageToken) => {
  if (nextPageToken === PAGE_2_TOKEN) {
    return { places: items.slice(PAGE_SIZE) };
  }

  const page = items.slice(0, PAGE_SIZE);
  if (items.length > PAGE_SIZE) {
    return { places: page, nextPageToken: PAGE_2_TOKEN };
  }
  return { places: page };
};

/**
 * Apply filter types + ordination like a real search backend would.
 * Unknown / empty types → full catalog; missing ordination → Mais avaliados.
 * Returns a paginated NearbyPlacesResponse.
 */
const searchPlaces = (body = {}, nextPageToken) => {
  const types = Array.isArray(body.types) ? body.types : [];
  const ordination = body.ordination || ORDINATION.MostRated;

  const filtered =
    types.length === 0
      ? searchResults
      : searchResults.filter((item) => types.includes(item.category));

  return paginate(sortByOrdination(filtered, ordination), nextPageToken);
};

const listPlaces = (nextPageToken) => paginate(places, nextPageToken);

const listRecommendations = (nextPageToken) =>
  paginate(recommendations, nextPageToken);

const getPlaceDetails = (id) => {
  const match =
    allNearby.find((item) => String(item.googlePlaceId) === String(id)) ||
    searchResults[0];

  return {
    googlePlaceId: match.googlePlaceId,
    name: match.name,
    about: `${match.name} — detalhes E2E determinísticos para validação visual.`,
    address: match.address,
    fullLocation: match.address,
    city: 'São Paulo',
    state: 'SP',
    rating: match.rating,
    userRatingsTotal: match.userRatingsTotal,
    distanceFromUserLocation: match.distanceFromUserLocation,
    contact: '+55 11 3000-0000',
    businessHoursSummary: ['Seg-Sex 09:00-18:00'],
    photos: [],
    gallerySummaryImages: [],
    photoOfReviewProfiles: [],
  };
};

module.exports = {
  LIST_SIZE,
  PAGE_SIZE,
  PAGE_2_TOKEN,
  FILTER_TYPES,
  ORDINATION,
  places,
  recommendations,
  searchResults,
  searchPlaces,
  listPlaces,
  listRecommendations,
  getPlaceDetails,
};
