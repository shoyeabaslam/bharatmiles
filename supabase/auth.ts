import db from './client'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.NEXT_JWT_SECRET!

export async function requireAuth(req: Request) {
  const auth = req.headers.get('authorization')
  if (!auth?.startsWith('Bearer ')) {
    throw new Error('Unauthorized')
  }

  const token = auth.split(' ')[1]

  const payload = jwt.verify(token, JWT_SECRET) as {
    sub: string
    role: string
  }

  const res = await db.query(
    'SELECT * FROM logins WHERE id = $1',
    [payload.sub]
  )

  const user = res.rows[0]
  if (!user) {
    throw new Error('Unauthorized')
  }

  return user
}

export async function requireAdminAuth(req: Request) {
  const user = await requireAuth(req)

  if (user.role !== 'Admin') {
    throw new Error('Forbidden')
  }

  return user
}