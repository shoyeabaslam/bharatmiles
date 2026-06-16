import { NextResponse } from 'next/server'
import db from '@/supabase/client'

export async function GET(req: Request) {
  try {
    const res = await db.query('SELECT id, key, value FROM configuration ORDER BY key ASC')
    return NextResponse.json({ rows: res.rows || [] })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}
