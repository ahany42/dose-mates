import pg from 'pg';
import ca from './supabase-ca.js';

let pool;
function getPool() {
  if (pool) return pool;
  // URL's own error would write the address, password included, to the logs.
  const url = URL.parse(process.env.POSTGRES_URL);
  if (!url) throw new Error('POSTGRES_URL is not a valid address.');
  const local = ['localhost', '127.0.0.1'].includes(url.hostname);
  // An sslmode in the address would override the certificate check below.
  url.search = '';
  pool = new pg.Pool({
    connectionString: url.href,
    ssl: local ? false : { ca },
    max: 3, idleTimeoutMillis: 10000, connectionTimeoutMillis: 8000,
  });
  pool.on('error', (error) => console.error('Idle database connection failed:', error.message));
  return pool;
}

export const rows = async (sql, values) => (await getPool().query(sql, values)).rows;
export const one = async (sql, values) => (await rows(sql, values))[0] ?? null;
export const DUPLICATE = '23505';

export const USER = `id, name, email, password, family_id as family, relation, face`;
export const FAMILY = `id, patient_name as "patientName", patient_face as "patientFace", timezone,
  missed_after as "missedAfter", invite_code as "inviteCode", owner_id as owner`;
export const PET = 'id, name, species, archived';
export const MEDICINE = `id, pet_id as pet, member_id as member, name, strength, amount, food, times, frequency, duration,
  start_date as "startDate", start_time as "startTime", archived`;
