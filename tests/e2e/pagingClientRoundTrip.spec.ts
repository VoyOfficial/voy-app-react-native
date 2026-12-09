/**
 * Client ↔ E2E-mock round trip for short-page prefetch.
 * Mirrors the three Maestro load-more flows without the emulator: real HTTP
 * (AxiosAdapter) + Remote* use cases + presentation hooks against e2e/mock.
 */
import http from 'http';
import { AddressInfo } from 'net';
import { renderHook, waitFor } from '@testing-library/react-native';
import { AxiosAdapter } from '~/infra/http';
import {
  RemoteListPlaces,
  RemoteListRecommendations,
  RemoteSearchPlaces,
} from '~/data/useCases';
import { AnalyticsTracker } from '~/domain/analytics';
import { Ordination } from '~/domain/enums';
import { Coordinates, LocationService } from '~/domain/protocols';
import { useSearch } from '~/presentation/search';
import FilterModel from '~/presentation/search/model/Filter';
import usePlaceList, {
  Origin,
} from '~/presentation/placeList/usePlaceList';

/* eslint-disable @typescript-eslint/no-var-requires */
const { createServer, BASE } = require('../../e2e/mock/server.js');
const fixtures = require('../../e2e/mock/fixtures.js');
/* eslint-enable @typescript-eslint/no-var-requires */

const analyticsStub: AnalyticsTracker = {
  trackEvent: () => undefined,
};

const locationServiceStub: LocationService = {
  requestPermission: async () => true,
  getCurrentPosition: async (): Promise<Coordinates> => ({
    latitude: -23.5505,
    longitude: -46.6333,
  }),
};

const listen = (server: http.Server): Promise<number> =>
  new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address() as AddressInfo;
      resolve(address.port);
    });
  });

const close = (server: http.Server): Promise<void> =>
  new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });

describe('E2E mock client round-trip: short-page prefetch', () => {
  let server: http.Server;
  let baseUrl: string;
  let httpClient: AxiosAdapter;

  beforeAll(async () => {
    server = createServer(0);
    const port = await listen(server);
    baseUrl = `http://127.0.0.1:${port}${BASE}`;
    httpClient = new AxiosAdapter();
  });

  afterAll(async () => {
    await close(server);
  });

  test('Search: page1+page2 titles match Maestro search-load-more', async () => {
    const searchPlaces = new RemoteSearchPlaces(
      `${baseUrl}/places/search`,
      httpClient,
      analyticsStub,
    );
    const { result } = renderHook(() =>
      useSearch({
        searchPlaces,
        locationService: locationServiceStub,
        filterModel: new FilterModel(),
        goBack: () => undefined,
        navigate: () => undefined,
      }),
    );

    await result.current.searchTo('cafe');

    await waitFor(() => {
      expect(result.current.placeList.length).toBeGreaterThanOrEqual(4);
    });

    // Maestro asserts title_0 then title_2 after short-page fill.
    expect(result.current.placeList[0].title).toBe('E2E Cafe Rooftop');
    expect(result.current.placeList[2].title).toBe('E2E Cafe Pet Friendly');
    expect(result.current.placeList[2].id).toBeTruthy();
  });

  test('PlaceList Descobrir: page2 first card is E2E Padaria Aurora', async () => {
    const listPlaces = new RemoteListPlaces(
      `${baseUrl}/places`,
      httpClient,
      analyticsStub,
    );
    const listRecommendations = new RemoteListRecommendations(
      `${baseUrl}/places/recommendations`,
      httpClient,
      analyticsStub,
    );

    const { result } = renderHook(() =>
      usePlaceList({
        navigate: () => undefined,
        origin: Origin.Places,
        listPlaces,
        listRecommendations,
        locationService: locationServiceStub,
      }),
    );

    await waitFor(() => {
      expect(result.current.list.length).toBeGreaterThanOrEqual(4);
    });

    expect(result.current.list[2].title).toBe('E2E Padaria Aurora');
  });

  test('PlaceList Recomendações: page2 first card is E2E Cafe Specialty', async () => {
    const listPlaces = new RemoteListPlaces(
      `${baseUrl}/places`,
      httpClient,
      analyticsStub,
    );
    const listRecommendations = new RemoteListRecommendations(
      `${baseUrl}/places/recommendations`,
      httpClient,
      analyticsStub,
    );

    const { result } = renderHook(() =>
      usePlaceList({
        navigate: () => undefined,
        origin: Origin.Recommendations,
        listPlaces,
        listRecommendations,
        locationService: locationServiceStub,
      }),
    );

    await waitFor(() => {
      expect(result.current.list.length).toBeGreaterThanOrEqual(4);
    });

    expect(result.current.list[2].title).toBe('E2E Cafe Specialty');
  });

  test('Remote clients request nextPageToken on page 2', async () => {
    const searchPlaces = new RemoteSearchPlaces(
      `${baseUrl}/places/search`,
      httpClient,
      analyticsStub,
    );
    const filterParam = { types: [], ordination: Ordination.MostRated };
    const location = { lat: '-23.5505', long: '-46.6333' };
    const page1 = await searchPlaces.search('cafe', filterParam, location);
    expect(page1.items).toHaveLength(fixtures.PAGE_SIZE);
    expect(page1.nextPageToken).toBe(fixtures.PAGE_2_TOKEN);

    const page2 = await searchPlaces.search(
      'cafe',
      filterParam,
      location,
      page1.nextPageToken,
    );
    expect(page2.items.length).toBe(fixtures.LIST_SIZE - fixtures.PAGE_SIZE);
    expect(page2.items[0].title).toBe('E2E Cafe Pet Friendly');
    expect(page2.nextPageToken).toBeUndefined();
  });
});
