export type ReBotApiResource =
  | 'state'
  | 'users'
  | 'transfers'
  | 'recycling'
  | 'ads'
  | 'bins'
  | 'rewards';

export interface ReBotApiResponse<T = any> {
  ok: boolean;
  source: 'api' | 'local';
  data?: T;
  message?: string;
}

const rawApiUrl = (import.meta as any).env?.VITE_REBOT_API_URL as string | undefined;
const apiToken = (import.meta as any).env?.VITE_REBOT_API_TOKEN as string | undefined;

export const REBOT_API_BASE_URL = rawApiUrl ? rawApiUrl.trim().replace(/\/$/, '') : '';
export const isReBotApiConfigured = Boolean(REBOT_API_BASE_URL);

function buildHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (apiToken) {
    headers['Authorization'] = `Bearer ${apiToken}`;
  }
  return headers;
}

export async function apiRequest<T = any>(
  resource: ReBotApiResource,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
    id?: string;
    body?: unknown;
    query?: Record<string, string | number | boolean | undefined>;
  } = {}
): Promise<ReBotApiResponse<T>> {
  if (!REBOT_API_BASE_URL) {
    return {
      ok: false,
      source: 'local',
      message: 'VITE_REBOT_API_URL not set; using local app state.',
    };
  }

  const { method = 'GET', id, body, query } = options;
  const pathPart = id ? `/api/${resource}/${encodeURIComponent(id)}` : `/api/${resource}`;
  const url = new URL(`${REBOT_API_BASE_URL}${pathPart}`);

  if (query) {
    Object.entries(query).forEach(([k, v]) => {
      if (v !== undefined && v !== null && String(v) !== '') {
        url.searchParams.set(k, String(v));
      }
    });
  }

  try {
    const res = await fetch(url.toString(), {
      method,
      headers: buildHeaders(),
      body: body !== undefined && method !== 'GET' ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let parsed: any = null;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      parsed = text;
    }

    if (!res.ok) {
      return {
        ok: false,
        source: 'api',
        data: parsed,
        message: (parsed && parsed.message) || `API request failed (${res.status})`,
      };
    }

    return {
      ok: true,
      source: 'api',
      data: parsed,
    };
  } catch (err: any) {
    return {
      ok: false,
      source: 'local',
      message: err?.message || 'Unable to reach ReBot API; kept local state.',
    };
  }
}

export const rebotApi = {
  getState: (email?: string) => apiRequest('state', { query: { email } }),
  syncUser: (user: unknown) => apiRequest('users', { method: 'POST', body: user }),
  recordTransfer: (transfer: unknown) => apiRequest('transfers', { method: 'POST', body: transfer }),
  recordRecycling: (submission: unknown) => apiRequest('recycling', { method: 'POST', body: submission }),
  updateRecyclingStatus: (id: string, status: 'APPROVED' | 'REJECTED') =>
    apiRequest('recycling', { method: 'PATCH', id, body: { status } }),
  saveAdCampaign: (campaign: unknown) => apiRequest('ads', { method: 'POST', body: campaign }),
  toggleAdCampaign: (id: string, status: 'ACTIVE' | 'PAUSED') =>
    apiRequest('ads', { method: 'PATCH', id, body: { status } }),
  updateBinTelemetry: (machineId: string, patch: unknown) =>
    apiRequest('bins', { method: 'PATCH', id: machineId, body: patch }),
  recordRewardRedemption: (redemption: unknown) =>
    apiRequest('rewards', { method: 'POST', body: redemption }),
};
