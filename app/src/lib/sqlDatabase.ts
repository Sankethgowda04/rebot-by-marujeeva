export interface SqlUserSyncPayload {
  email: string;
  display_name: string;
  user_type: string;
  role: string;
  qr_token: string;
  referral_code: string;
  points_balance: number;
  total_bottles_recycled?: number;
  personal_notes?: string;
}

export interface SqlLedgerPayload {
  user_email: string;
  counterparty_email?: string | null;
  tx_type: 'recycle_credit' | 'qr_send' | 'qr_receive' | 'reward_redeem' | 'referral_bonus';
  title: string;
  points_delta: number;
  idempotency_key?: string;
}

export interface SqlRecyclingPayload {
  user_email: string;
  machine_id: string;
  bottle_count: number;
  points_awarded: number;
  status?: 'pending' | 'verified' | 'rejected';
}

const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSqlDatabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

function sqlHeaders(): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    apikey: supabaseAnonKey || '',
    Authorization: `Bearer ${supabaseAnonKey || ''}`,
  };
}

export async function upsertUserToSqlDatabase(
  payload: SqlUserSyncPayload
): Promise<{ ok: boolean; message: string }> {
  if (!supabaseUrl || !supabaseAnonKey) {
    return { ok: false, message: 'SQL database env vars not configured yet.' };
  }
  try {
    const endpoint = `${supabaseUrl.replace(/\/$/, '')}/rest/v1/rebot_users?on_conflict=email`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        ...sqlHeaders(),
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify({
        ...payload,
        email: payload.email.trim().toLowerCase(),
        updated_at: new Date().toISOString(),
      }),
    });
    if (!res.ok) {
      return { ok: false, message: `SQL sync failed (${res.status})` };
    }
    return { ok: true, message: 'Synced user to SQL database.' };
  } catch {
    return { ok: false, message: 'Network error syncing to SQL database.' };
  }
}

export async function fetchUserFromSqlByEmail(
  email: string
): Promise<SqlUserSyncPayload | null> {
  if (!supabaseUrl || !supabaseAnonKey) return null;
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail) return null;
  try {
    const endpoint = `${supabaseUrl.replace(/\/$/, '')}/rest/v1/rebot_users?email=eq.${encodeURIComponent(
      cleanEmail
    )}&select=*&limit=1`;
    const res = await fetch(endpoint, { headers: sqlHeaders() });
    if (!res.ok) return null;
    const rows = await res.json();
    if (Array.isArray(rows) && rows.length > 0) {
      return rows[0] as SqlUserSyncPayload;
    }
    return null;
  } catch {
    return null;
  }
}

export async function insertLedgerRowToSql(payload: SqlLedgerPayload): Promise<boolean> {
  if (!supabaseUrl || !supabaseAnonKey) return false;
  try {
    const endpoint = `${supabaseUrl.replace(/\/$/, '')}/rest/v1/ledger_transactions`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        ...sqlHeaders(),
        Prefer: 'resolution=ignore-duplicates,return=minimal',
      },
      body: JSON.stringify({
        ...payload,
        user_email: payload.user_email.trim().toLowerCase(),
        counterparty_email: payload.counterparty_email
          ? payload.counterparty_email.trim().toLowerCase()
          : null,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function insertRecyclingRowToSql(payload: SqlRecyclingPayload): Promise<boolean> {
  if (!supabaseUrl || !supabaseAnonKey) return false;
  try {
    const endpoint = `${supabaseUrl.replace(/\/$/, '')}/rest/v1/recycling_submissions`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        ...sqlHeaders(),
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        ...payload,
        user_email: payload.user_email.trim().toLowerCase(),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
