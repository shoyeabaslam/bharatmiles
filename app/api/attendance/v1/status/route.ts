import { NextResponse } from 'next/server'
import db from '@/supabase/client'
import { requireAuth } from '@/supabase/auth'

export async function GET(req: Request) {
  const auth = req.headers.get('authorization')
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const user = await requireAuth(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const res = await db.query('SELECT id, clock_in, clock_out FROM attendance WHERE employee_id=$1 AND clock_in::date = CURRENT_DATE ORDER BY clock_in DESC LIMIT 1', [user.id])
  const row = res && res.rows && res.rows[0] ? res.rows[0] : null
  return NextResponse.json({ today: !!row, record: row })
}
