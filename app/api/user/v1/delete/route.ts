import { NextResponse } from 'next/server'
import db from '@/supabase/client'
import { requireAdminAuth } from '@/supabase/auth'

export async function DELETE(req: Request) {
  const admin = await requireAdminAuth(req)
  if (!(admin && admin.id)) return admin
  const { id } = await req.json()
  await db.query('DELETE FROM logins WHERE id=$1', [id])
  return NextResponse.json({ ok: true })
}
