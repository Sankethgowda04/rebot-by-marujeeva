import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const PORT = Number(process.env.REBOT_API_PORT || 4000);
const DATA_FILE = path.resolve(process.cwd(), 'api/rebot-api-store.json');

function loadStore() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    }
  } catch {
    // Fallback to initial state
  }
  return {
    users: {},
    transfers: [],
    recycling: [],
    ads: [],
    bins: {},
    rewards: [],
  };
}

function saveStore(store) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), 'utf-8');
}

const store = loadStore();

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
  });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve({});
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    return sendJson(res, 204, {});
  }

  const urlObj = new URL(req.url || '/', `http://localhost:${PORT}`);
  const parts = urlObj.pathname.split('/').filter(Boolean); // ['api', '<resource>', '<id>?']

  if (parts[0] !== 'api' || !parts[1]) {
    return sendJson(res, 404, { ok: false, message: 'Use /api/<resource> endpoints.' });
  }

  const resource = parts[1];
  const id = parts[2] ? decodeURIComponent(parts[2]) : undefined;
  const body = await readBody(req);

  if (resource === 'state' && req.method === 'GET') {
    return sendJson(res, 200, { ok: true, state: store });
  }

  if (resource === 'users' && req.method === 'POST') {
    const key = String(body.email || body.uid || Date.now()).toLowerCase();
    store.users[key] = { ...(store.users[key] || {}), ...body, updatedAt: new Date().toISOString() };
    saveStore(store);
    return sendJson(res, 200, { ok: true, user: store.users[key] });
  }

  if (resource === 'transfers' && req.method === 'POST') {
    const entry = { ...body, recordedAt: new Date().toISOString() };
    store.transfers.unshift(entry);
    saveStore(store);
    return sendJson(res, 200, { ok: true, transfer: entry });
  }

  if (resource === 'recycling') {
    if (req.method === 'POST') {
      const entry = { ...body, recordedAt: new Date().toISOString() };
      store.recycling.unshift(entry);
      saveStore(store);
      return sendJson(res, 200, { ok: true, submission: entry });
    }
    if (req.method === 'PATCH' && id) {
      store.recycling = store.recycling.map((item) =>
        item.id === id ? { ...item, ...body, updatedAt: new Date().toISOString() } : item
      );
      saveStore(store);
      return sendJson(res, 200, { ok: true, id, status: body.status });
    }
  }

  if (resource === 'ads') {
    if (req.method === 'POST') {
      const entry = { ...body, recordedAt: new Date().toISOString() };
      store.ads.unshift(entry);
      saveStore(store);
      return sendJson(res, 200, { ok: true, campaign: entry });
    }
    if (req.method === 'PATCH' && id) {
      store.ads = store.ads.map((ad) =>
        ad.id === id ? { ...ad, ...body, updatedAt: new Date().toISOString() } : ad
      );
      saveStore(store);
      return sendJson(res, 200, { ok: true, id });
    }
  }

  if (resource === 'bins' && req.method === 'PATCH' && id) {
    store.bins[id] = { ...(store.bins[id] || {}), ...body, updatedAt: new Date().toISOString() };
    saveStore(store);
    return sendJson(res, 200, { ok: true, machineId: id, bin: store.bins[id] });
  }

  if (resource === 'rewards' && req.method === 'POST') {
    const entry = { ...body, recordedAt: new Date().toISOString() };
    store.rewards.unshift(entry);
    saveStore(store);
    return sendJson(res, 200, { ok: true, redemption: entry });
  }

  return sendJson(res, 405, { ok: false, message: `Unsupported ${req.method} on /api/${resource}` });
});

server.listen(PORT, () => {
  console.log(`ReBot API server running at http://localhost:${PORT}`);
});
