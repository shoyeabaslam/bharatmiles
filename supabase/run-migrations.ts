import fs from 'fs'
import path from 'path'
import { Client } from 'pg'
import dotenv from 'dotenv'

dotenv.config()

const MIGRATIONS_DIR = path.join(process.cwd(), 'supabase', 'migrations')

async function run() {
  const client = new Client({
    connectionString: process.env.NEXT_SUPABASE_CONNECTION_STRING,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined,
  })

  await client.connect()

  const files = fs.readdirSync(MIGRATIONS_DIR).filter(f => f.endsWith('.sql')).sort()

  try {
    for (const file of files) {
      const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8')
      await client.query(sql)
    }
  } catch (err) {
    console.error('Migration failed', err)
    process.exit(1)
  } finally {
    await client.end()
  }
}

run().catch(err => {
  console.error(err)
  process.exit(1)
})
