import { NextResponse } from 'next/server'
import db from '@/supabase/client'
// bcrypt hashing intentionally removed per request
import { requireAdminAuth } from '@/supabase/auth'

export async function POST(req: Request) {
  const admin = await requireAdminAuth(req)
  if (!(admin && admin.id)) return admin
  const body = await req.json()
  const { name, email, password, id_number, role, phone } = body
  const res = await db.query(
    'INSERT INTO logins(name,email,password,id_number,role,phone) VALUES($1,$2,$3,$4,$5,$6) RETURNING *',
    [name, email, password, id_number, role, phone]
  )
  return NextResponse.json(res.rows[0])
}
