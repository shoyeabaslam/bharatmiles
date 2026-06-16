import { NextResponse } from 'next/server'
import db from '@/supabase/client'
import { requireAdminAuth } from '@/supabase/auth'

export async function POST(req: Request) {
  try {
    await requireAdminAuth(req)
    const body = await req.json()
    const { key, value } = body
    const res = await db.query('INSERT INTO configuration(key,value) VALUES($1,$2) RETURNING *', [key, value])
    return NextResponse.json(res.rows[0])
  } catch (err) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}
