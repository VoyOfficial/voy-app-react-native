#!/usr/bin/env node
/**
 * Deterministic HTTP mock for Maestro E2E (#110).
 * Speaks the mobile v1 registration contract — not the legacy root server.js.
 *
 * Base path: /api/registration/v1
 * Emulator host: bind 0.0.0.0 and point API_URL at http://10.0.2.2:<port>/api/registration
 *
 * List/search honor query `nextPageToken` (NearbyPlacesResponse paging).
 */

const http = require('http');
const { URL } = require('url');
const fixtures = require('./fixtures');

const DEFAULT_PORT = 8080;
const BASE = '/api/registration/v1';

const getPort = () => Number(process.env.E2E_MOCK_PORT || DEFAULT_PORT);

/** Holds page-2 long enough for Maestro to screenshot the load-more skeleton. */
const getPage2DelayMs = () =>
  Number(process.env.E2E_MOCK_PAGE2_DELAY_MS || 0);

const maybeDelayPage2 = async (nextPageToken) => {
  if (!nextPageToken) {
    return;
  }
  const ms = getPage2DelayMs();
  if (!(ms > 0)) {
    return;
  }
  // eslint-disable-next-line no-console
  console.log(`[e2e-mock] delaying page-2 response ${ms}ms`);
  await new Promise((resolve) => setTimeout(resolve, ms));
};

const send = (res, statusCode, body) => {
  const isEmpty = body === undefined || body === null || body === '';
  // Put nextPageToken first so truncation bugs are obvious in logs/clients.
  const ordered =
    !isEmpty &&
    typeof body === 'object' &&
    !Array.isArray(body) &&
    body.nextPageToken
      ? { nextPageToken: body.nextPageToken, places: body.places }
      : body;
  const payload = isEmpty ? '' : JSON.stringify(ordered);
  // eslint-disable-next-line no-console
  console.log(
    `[e2e-mock] send ${statusCode} bytes=${Buffer.byteLength(payload)} token=${
      ordered && ordered.nextPageToken ? ordered.nextPageToken : '-'
    } places=${
      ordered && Array.isArray(ordered.places) ? ordered.places.length : '-'
    }`,
  );
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  });
  res.end(payload);
};

const readBody = (req) =>
  new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) {
        resolve(undefined);
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });

/**
 * @param {import('http').IncomingMessage} req
 * @param {import('http').ServerResponse} res
 * @param {{ port?: number }} [options]
 */
const handleRequest = async (req, res, options = {}) => {
  const port = options.port || getPort();
  const method = (req.method || 'GET').toUpperCase();
  const url = new URL(req.url || '/', `http://127.0.0.1:${port}`);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const nextPageToken = url.searchParams.get('nextPageToken') || undefined;
  // eslint-disable-next-line no-console
  console.log(
    `[e2e-mock] ${method} ${path}${url.search || ''}${
      nextPageToken ? ` (pageToken=${nextPageToken})` : ''
    }`,
  );

  if (method === 'OPTIONS') {
    send(res, 204, '');
    return { statusCode: 204, path };
  }

  if (method === 'GET' && path === `${BASE}/places/recommendations`) {
    await maybeDelayPage2(nextPageToken);
    send(res, 200, fixtures.listRecommendations(nextPageToken));
    return { statusCode: 200, path };
  }

  if (method === 'POST' && path === `${BASE}/places/search`) {
    let body;
    try {
      body = await readBody(req);
    } catch {
      send(res, 400, { error: 'invalid json body' });
      return { statusCode: 400, path };
    }
    await maybeDelayPage2(nextPageToken);
    send(res, 200, fixtures.searchPlaces(body || {}, nextPageToken));
    return { statusCode: 200, path };
  }

  // Exact list route before /places/:id
  if (method === 'GET' && path === `${BASE}/places`) {
    await maybeDelayPage2(nextPageToken);
    send(res, 200, fixtures.listPlaces(nextPageToken));
    return { statusCode: 200, path };
  }

  const placeDetailsMatch = path.match(
    new RegExp(`^${BASE}/places/([^/]+)$`),
  );
  if (method === 'GET' && placeDetailsMatch) {
    const placeId = decodeURIComponent(placeDetailsMatch[1]);
    send(res, 200, fixtures.getPlaceDetails(placeId));
    return { statusCode: 200, path };
  }

  if (method === 'GET' && path === '/health') {
    send(res, 200, { ok: true });
    return { statusCode: 200, path };
  }

  send(res, 404, { error: 'not found', path });
  return { statusCode: 404, path };
};

const createServer = (port = getPort()) => {
  const server = http.createServer((req, res) => {
    handleRequest(req, res, { port }).catch((error) => {
      send(res, 500, { error: String(error && error.message) });
    });
  });
  return server;
};

const start = (port = getPort()) => {
  const server = createServer(port);
  server.listen(port, '0.0.0.0', () => {
    // eslint-disable-next-line no-console
    console.log(
      `[e2e-mock] listening on http://0.0.0.0:${port}${BASE} (emulator → 10.0.2.2:${port})`,
    );
  });
  return server;
};

if (require.main === module) {
  start();
}

module.exports = {
  BASE,
  createServer,
  getPage2DelayMs,
  getPort,
  handleRequest,
  start,
};
