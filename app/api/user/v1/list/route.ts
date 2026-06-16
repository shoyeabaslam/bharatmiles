import { NextResponse } from 'next/server'
import db from '@/supabase/client'
import { requireAdminAuth } from '@/supabase/auth'

export async function GET(req: Request) {
  try {
    await requireAdminAuth(req)

    const url = new URL(req.url)
    const q = url.searchParams.get('q')
    const role = url.searchParams.get('role')

    let sql = `SELECT id, name, email, id_number, role, phone FROM logins WHERE 1=1`
    const params: any[] = []

    if (role) {
      params.push(role)
      sql += ` AND role = $${params.length}`
    }

    if (q) {
      params.push(`%${q}%`)
      params.push(`%${q}%`)
      sql += ` AND (name ILIKE $${params.length - 1} OR email ILIKE $${params.length})`
    }

    sql += ' ORDER BY name ASC LIMIT 200'

    const res = await db.query(sql, params)
    return NextResponse.json({ rows: res.rows || [] })
  } catch (err) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}
