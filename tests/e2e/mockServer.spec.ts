import http from 'http';
import { AddressInfo } from 'net';

/* CommonJS mock used by CI (`node e2e/mock/server.js`) — load the same modules here. */
/* eslint-disable @typescript-eslint/no-var-requires */
const {
  createServer,
  handleRequest,
  BASE,
} = require('../../e2e/mock/server.js');
const fixtures = require('../../e2e/mock/fixtures.js');
/* eslint-enable @typescript-eslint/no-var-requires */

type MockReq = {
  method?: string;
  url?: string;
  on: (event: string, cb: (...args: any[]) => void) => void;
};

const createMockReq = (method: string, url: string, body?: string): MockReq => {
  const listeners: Record<string, Array<(...args: any[]) => void>> = {};
  const req: MockReq = {
    method,
    url,
    on: (event, cb) => {
      listeners[event] = listeners[event] || [];
      listeners[event].push(cb);
      if (event === 'data' && body !== undefined) {
        cb(Buffer.from(body));
      }
      if (event === 'end') {
        setImmediate(() => cb());
      }
    },
  };
  return req;
};

const createMockRes = () => {
  let statusCode = 0;
  let body = '';
  const res = {
    writeHead: (code: number) => {
      statusCode = code;
    },
    end: (payload = '') => {
      body = String(payload);
    },
    get statusCode() {
      return statusCode;
    },
    get body() {
      return body;
    },
  };
  return res;
};

describe('E2E mock server (registration v1)', () => {
  test('GET recommendations returns first page + nextPageToken', async () => {
    const req = createMockReq(
      'GET',
      `${BASE}/places/recommendations?latitude=-23.55&longitude=-46.63`,
    );
    const res = createMockRes();

    await handleRequest(req, res, { port: 8080 });

    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.body);
    expect(body.places).toHaveLength(fixtures.PAGE_SIZE);
    expect(body.nextPageToken).toBe(fixtures.PAGE_2_TOKEN);
    expect(body.places[0].name).toBe('E2E Spot Recomendado');
    expect(body.places[1].name).toBe('E2E Cantina Italiana');
  });

  test('GET recommendations with nextPageToken returns page 2 without token', async () => {
    const req = createMockReq(
      'GET',
      `${BASE}/places/recommendations?latitude=-23.55&longitude=-46.63&nextPageToken=${fixtures.PAGE_2_TOKEN}`,
    );
    const res = createMockRes();

    await handleRequest(req, res, { port: 8080 });

    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.body);
    expect(body.places).toHaveLength(fixtures.LIST_SIZE - fixtures.PAGE_SIZE);
    expect(body.nextPageToken).toBeUndefined();
    expect(body.places[0].name).toBe('E2E Sushi House');
  });

  test('GET places returns first page + nextPageToken', async () => {
    const req = createMockReq(
      'GET',
      `${BASE}/places?latitude=-23.55&longitude=-46.63`,
    );
    const res = createMockRes();

    await handleRequest(req, res, { port: 8080 });

    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.body);
    expect(body.places).toHaveLength(fixtures.PAGE_SIZE);
    expect(body.nextPageToken).toBe(fixtures.PAGE_2_TOKEN);
    expect(body.places[0].name).toBe('E2E Cafe Central');
    expect(body.places[1].name).toBe('E2E Bistro da Esquina');
  });

  test('GET places with nextPageToken returns page 2 without token', async () => {
    const req = createMockReq(
      'GET',
      `${BASE}/places?latitude=-23.55&longitude=-46.63&nextPageToken=${fixtures.PAGE_2_TOKEN}`,
    );
    const res = createMockRes();

    await handleRequest(req, res, { port: 8080 });

    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.body);
    expect(body.places).toHaveLength(fixtures.LIST_SIZE - fixtures.PAGE_SIZE);
    expect(body.nextPageToken).toBeUndefined();
    expect(body.places[0].name).toBe('E2E Parque das Flores');
  });

  test('POST search sorts by Mais avaliados and paginates', async () => {
    const req = createMockReq(
      'POST',
      `${BASE}/places/search?place=cafe&latitude=-23.55&longitude=-46.63`,
      JSON.stringify({ types: [], ordination: 'Mais avaliados' }),
    );
    const res = createMockRes();

    await handleRequest(req, res, { port: 8080 });

    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.body);
    expect(body.places).toHaveLength(fixtures.PAGE_SIZE);
    expect(body.nextPageToken).toBe(fixtures.PAGE_2_TOKEN);
    expect(body.places[0].name).toBe('E2E Cafe Rooftop');
    expect(body.places[0].rating).toBe(4.9);
    expect(body.places[1].name).toBe('E2E Cafe Cowork');
  });

  test('POST search page 2 appends lower-rated cards', async () => {
    const req = createMockReq(
      'POST',
      `${BASE}/places/search?place=cafe&latitude=-23.55&longitude=-46.63&nextPageToken=${fixtures.PAGE_2_TOKEN}`,
      JSON.stringify({ types: [], ordination: 'Mais avaliados' }),
    );
    const res = createMockRes();

    await handleRequest(req, res, { port: 8080 });

    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.body);
    expect(body.places).toHaveLength(fixtures.LIST_SIZE - fixtures.PAGE_SIZE);
    expect(body.nextPageToken).toBeUndefined();
    expect(body.places[0].name).toBe('E2E Cafe Indie');
  });

  test('POST search adapts to Mais próximo and filter types', async () => {
    const closerReq = createMockReq(
      'POST',
      `${BASE}/places/search?place=cafe&latitude=-23.55&longitude=-46.63`,
      JSON.stringify({ types: [], ordination: 'Mais próximo' }),
    );
    const closerRes = createMockRes();
    await handleRequest(closerReq, closerRes, { port: 8080 });
    const closerBody = JSON.parse(closerRes.body);
    expect(closerBody.places).toHaveLength(fixtures.PAGE_SIZE);
    expect(closerBody.nextPageToken).toBe(fixtures.PAGE_2_TOKEN);
    expect(closerBody.places[0].name).toBe('E2E Search Result');
    expect(closerBody.places[0].distanceFromUserLocation).toBe('0.2 km');

    const filterReq = createMockReq(
      'POST',
      `${BASE}/places/search?place=cafe&latitude=-23.55&longitude=-46.63`,
      JSON.stringify({
        types: ['Cafeteiras'],
        ordination: 'Mais próximo',
      }),
    );
    const filterRes = createMockRes();
    await handleRequest(filterReq, filterRes, { port: 8080 });
    const filtered = JSON.parse(filterRes.body).places;
    expect(
      filtered.every((p: { category: string }) => p.category === 'Cafeteiras'),
    ).toBe(true);
    expect(filtered[0].name).toBe('E2E Cafe Busca 2');
    // Cafeteiras catalog has only 3 items (< PAGE_SIZE) → single page, no token.
    expect(filtered).toHaveLength(3);
    expect(JSON.parse(filterRes.body).nextPageToken).toBeUndefined();

    const ratedFilterReq = createMockReq(
      'POST',
      `${BASE}/places/search?place=cafe&latitude=-23.55&longitude=-46.63`,
      JSON.stringify({
        types: ['Cafeteiras'],
        ordination: 'Mais avaliados',
      }),
    );
    const ratedFilterRes = createMockRes();
    await handleRequest(ratedFilterReq, ratedFilterRes, { port: 8080 });
    expect(JSON.parse(ratedFilterRes.body).places[0].name).toBe(
      'E2E Cafe Indie',
    );
  });

  test('GET place details by id returns deterministic details', async () => {
    const placeId = fixtures.searchResults[0].googlePlaceId;
    const req = createMockReq('GET', `${BASE}/places/${placeId}`);
    const res = createMockRes();

    await handleRequest(req, res, { port: 8080 });

    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body)).toEqual(fixtures.getPlaceDetails(placeId));
    expect(JSON.parse(res.body).name).toBe('E2E Search Result');
  });

  test('unknown route is 404', async () => {
    const req = createMockReq('GET', '/api/registration/v1/unknown');
    const res = createMockRes();

    await handleRequest(req, res, { port: 8080 });

    expect(res.statusCode).toBe(404);
  });

  test('listening server answers /health without calling Render', async () => {
    const server: http.Server = createServer(0);
    await new Promise<void>((resolve) =>
      server.listen(0, '127.0.0.1', resolve),
    );
    const { port } = server.address() as AddressInfo;

    try {
      const response = await new Promise<{ statusCode?: number; body: string }>(
        (resolve, reject) => {
          http
            .get(`http://127.0.0.1:${port}/health`, (res) => {
              const chunks: Buffer[] = [];
              res.on('data', (chunk) => chunks.push(chunk));
              res.on('end', () =>
                resolve({
                  statusCode: res.statusCode,
                  body: Buffer.concat(chunks).toString('utf8'),
                }),
              );
            })
            .on('error', reject);
        },
      );

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual({ ok: true });
    } finally {
      await new Promise<void>((resolve, reject) =>
        server.close((error) => (error ? reject(error) : resolve())),
      );
    }
  });
});
