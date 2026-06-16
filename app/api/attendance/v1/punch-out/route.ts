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
    if (user && user.id && user.role === 'Employee') {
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

      const existing = await db.query(
        'SELECT id FROM attendance WHERE employee_id=$1 AND clock_out IS NULL ORDER BY clock_in DESC LIMIT 1',
        [user.id]
      )
      const row = existing && (existing.rows?.[0] || null)
      if (!row) return NextResponse.json({ error: 'No open attendance to punch out' }, { status: 409 })

      const res = await db.query(
        'UPDATE attendance SET clock_out = now(), notes = COALESCE(notes, $1), location = COALESCE(location, ST_SetSRID(ST_MakePoint($2, $3), 4326)::geography) WHERE id = $4 RETURNING *',
        [notes || null, location.lng, location.lat, row.id]
      )
      return NextResponse.json(res.rows[0])
    }
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  } catch (err) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}
