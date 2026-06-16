import { NextResponse } from 'next/server'
import db from '@/supabase/client'
import { requireAdminAuth } from '@/supabase/auth'

export async function DELETE(req: Request) {
  try {
    await requireAdminAuth(req)
    const body = await req.json()
    const { id } = body
    await db.query('DELETE FROM configuration WHERE id=$1', [id])
    return NextResponse.json({ ok: true })
  } catch (err) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}
