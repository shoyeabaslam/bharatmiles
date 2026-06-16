import { NextResponse } from 'next/server'
import db from '@/supabase/client'
import { requireAdminAuth } from '@/supabase/auth'

export async function GET(req: Request) {
  try {
    await requireAdminAuth(req)

    const res = await db.query(`
      SELECT l.id, l.name, l.email,
        COUNT(a.*) as days_worked,
        COALESCE(SUM(EXTRACT(EPOCH FROM (COALESCE(a.clock_out, now()) - a.clock_in))/3600),0)::numeric(10,2) as total_hours
      FROM logins l
      LEFT JOIN attendance a ON a.employee_id = l.id AND a.clock_in >= now() - INTERVAL '30 days'
      WHERE l.role = 'Employee'
      GROUP BY l.id, l.name, l.email
      ORDER BY total_hours DESC
      LIMIT 10
    `)

    return NextResponse.json({ rows: res.rows || [] })
  } catch (err) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}
