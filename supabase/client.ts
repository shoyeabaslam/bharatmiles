import { Pool } from 'pg'

const connectionString = process.env.NEXT_SUPABASE_CONNECTION_STRING || ''

const pool = new Pool({
  connectionString
});

export const db = pool

export default db
