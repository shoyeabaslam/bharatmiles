import { NextResponse } from 'next/server'
import db from '@/supabase/client'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.NEXT_JWT_SECRET!

export async function POST(req: Request) {
  const { email, password } = await req.json()
  const emailLowercase = email.toLowerCase()
  const res = await db.query('SELECT * FROM logins WHERE email=$1 and password=$2', [emailLowercase, password])
  const user = res.rows[0]
  if (!user) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
  const token = jwt.sign({ sub: String(user.id), role: user.role }, JWT_SECRET, { expiresIn: '8h' })
  return NextResponse.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } })
}
