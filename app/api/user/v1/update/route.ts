import { NextResponse } from 'next/server'
import db from '@/supabase/client'
import { requireAdminAuth } from '@/supabase/auth'

export async function PATCH(req: Request) {
  const admin = await requireAdminAuth(req)
  if (!(admin && admin.id)) return admin
  const body = await req.json()
  const { id, name, email, id_number, role, phone } = body
  const res = await db.query(
    'UPDATE logins SET name=$1,email=$2,id_number=$3,role=$4,phone=$5 WHERE id=$6 RETURNING *',
    [name, email, id_number, role, phone, id]
  )
  return NextResponse.json(res.rows[0])
}
