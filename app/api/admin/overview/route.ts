import { NextResponse } from 'next/server'
import db from '@/supabase/client'
import { requireAdminAuth } from '@/supabase/auth'

export async function GET(req: Request) {
  try {
    await requireAdminAuth(req)

    // total employees
    const empRes = await db.query('SELECT COUNT(*)::int AS total FROM logins WHERE role = $1', ['Employee'])
    const totalEmployees = empRes.rows?.[0]?.total || 0

    // active today (any clock_in today)
    const activeRes = await db.query(`SELECT COUNT(DISTINCT employee_id)::int as active_today FROM attendance WHERE clock_in::date = CURRENT_DATE`)
    const activeToday = activeRes.rows?.[0]?.active_today || 0

    // average hours per employee in last 30 days
    const avgRes = await db.query(`
      SELECT COALESCE(AVG(hours),0)::numeric(10,2) as avg_hours
      FROM (
        SELECT employee_id, SUM(EXTRACT(EPOCH FROM (COALESCE(clock_out, now()) - clock_in))/3600) as hours
        FROM attendance
        WHERE clock_in >= now() - INTERVAL '30 days'
        GROUP BY employee_id
      ) t
    `)
    const avgHours = parseFloat(avgRes.rows?.[0]?.avg_hours || '0')

    // missing punch outs today (clock_in today but no clock_out)
    const missingRes = await db.query(`SELECT COUNT(*)::int as missing FROM attendance WHERE clock_in::date = CURRENT_DATE AND clock_out IS NULL`)
    const missingPunchOuts = missingRes.rows?.[0]?.missing || 0

    return NextResponse.json({ totalEmployees, activeToday, avgHours, missingPunchOuts })
  } catch (err) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}
