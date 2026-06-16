import { NextResponse } from 'next/server'
import db from '@/supabase/client'
import { requireAdminAuth } from '@/supabase/auth'

export async function PATCH(req: Request) {
  try {
    await requireAdminAuth(req)
    const body = await req.json()
    const { id, key, value } = body
    const res = await db.query('UPDATE configuration SET key=$1,value=$2 WHERE id=$3 RETURNING *', [key, value, id])
    return NextResponse.json(res.rows[0])
  } catch (err) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}
