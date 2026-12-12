/**
 * Client ↔ E2E-mock round trip for scroll-driven loadMore.
 * PAGE_SIZE=6 exceeds short-page prefetch threshold, so hooks leave page 1
 * alone until loadMore (Maestro scroll → onEndReached) runs.
 */
import http from 'http';
import { AddressInfo } from 'net';
import { waitFor } from '@testing-library/react-native';
import { AxiosAdapter } from '~/infra/http';
import {
  RemoteListPlaces,
  RemoteListRecommendations,
  RemoteSearchPlaces,
} from '~/data/useCases';
import { AnalyticsTracker } from '~/domain/analytics';
import { Ordination } from '~/domain/enums';
import { Coordinates, LocationService } from '~/domain/protocols';
import { useSearch } from '../../src/presentation/search';
import FilterModel from '../../src/presentation/search/model/Filter';
import usePlaceList, {
  Origin,
} from '../../src/presentation/placeList/usePlaceList';
import { renderHookWithQueryClient as renderHook } from '../presentation/helpers/queryClientWrapper';

/* eslint-disable @typescript-eslint/no-var-requires */
const { createServer, BASE } = require('../../e2e/mock/server.js');
const fixtures = require('../../e2e/mock/fixtures.js');
/* eslint-enable @typescript-eslint/no-var-requires */

const analyticsStub: AnalyticsTracker = {
  trackEvent: async () => true,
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

describe('E2E mock client round-trip: scroll loadMore', () => {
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

  test('Search: loadMore appends page-2 title_6 (E2E Cafe Indie)', async () => {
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
      expect(result.current.placeList).toHaveLength(fixtures.PAGE_SIZE);
    });
    expect(result.current.placeList[0].title).toBe('E2E Cafe Rooftop');
    expect(result.current.hasNextPage).toBe(true);

    await result.current.loadMore();

    await waitFor(() => {
      expect(result.current.placeList.length).toBe(fixtures.LIST_SIZE);
    });
    expect(result.current.placeList[6].title).toBe('E2E Cafe Indie');
  });

  test('PlaceList Descobrir: loadMore appends E2E Parque das Flores', async () => {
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
      expect(result.current.list).toHaveLength(fixtures.PAGE_SIZE);
    });
    expect(result.current.list[0].title).toBe('E2E Cafe Central');

    await result.current.loadMore();

    await waitFor(() => {
      expect(result.current.list.length).toBe(fixtures.LIST_SIZE);
    });
    expect(result.current.list[6].title).toBe('E2E Parque das Flores');
  });

  test('PlaceList Recomendações: loadMore appends E2E Sushi House', async () => {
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
      expect(result.current.list).toHaveLength(fixtures.PAGE_SIZE);
    });
    expect(result.current.list[0].title).toBe('E2E Spot Recomendado');

    await result.current.loadMore();

    await waitFor(() => {
      expect(result.current.list.length).toBe(fixtures.LIST_SIZE);
    });
    expect(result.current.list[6].title).toBe('E2E Sushi House');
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
    expect(page2.items[0].title).toBe('E2E Cafe Indie');
    expect(page2.nextPageToken).toBeUndefined();
  });
});
