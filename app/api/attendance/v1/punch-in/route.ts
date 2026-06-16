import { NextResponse } from 'next/server'
import db from '@/supabase/client'
import { requireAuth } from '@/supabase/auth'

export async function POST(req: Request) {
  const auth = req.headers.get('authorization')
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const user = await requireAuth(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (user.role !== 'Employee') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    let body: any = {}
    try {
      body = await req.json()
    } catch (e) {
      body = {}
    }

    const { location, notes } = body || {}
    if (!location || typeof location.lat !== 'number' || typeof location.lng !== 'number') {
      return NextResponse.json({ error: 'Location required' }, { status: 400 })
    }

    const exists = await db.query(
      'SELECT id FROM attendance WHERE employee_id=$1 AND clock_in::date = CURRENT_DATE LIMIT 1',
      [user.id]
    )
  if (exists && (exists.rowCount || exists.rows?.length)) {
      return NextResponse.json({ error: 'Already punched in today' }, { status: 409 })
    }

    const res = await db.query(
      'INSERT INTO attendance(employee_id, clock_in, location, notes) VALUES($1, now(), ST_SetSRID(ST_MakePoint($2, $3), 4326)::geography, $4) RETURNING *',
      [user.id, location.lng, location.lat, notes || null]
    )
    return NextResponse.json(res.rows[0])
  } catch (err) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}
