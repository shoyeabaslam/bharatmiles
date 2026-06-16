import { NextResponse } from 'next/server'
import db from '@/supabase/client'
import { requireAuth } from '@/supabase/auth'

export async function GET(req: Request) {
  const auth = req.headers.get('authorization')
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const user = await requireAuth(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // support optional date range filtering via query params: start, end (YYYY-MM-DD)
  const url = new URL(req.url)
  const start = url.searchParams.get('start')
  const end = url.searchParams.get('end')

  let sql = `SELECT id, clock_in, clock_out, notes, ST_X(location::geometry) as lng, ST_Y(location::geometry) as lat
     FROM attendance
     WHERE employee_id=$1`
  const params: any[] = [user.id]

  if (start) {
    params.push(start)
    sql += ` AND clock_in::date >= $${params.length}`
  }

  if (end) {
    params.push(end)
    sql += ` AND clock_in::date <= $${params.length}`
  }

  sql += ' ORDER BY clock_in DESC LIMIT 1000'

  const res = await db.query(sql, params)

  return NextResponse.json({ rows: res.rows || [] })
}
