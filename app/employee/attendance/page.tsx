
"use client"

import { useEffect, useState } from 'react'
import AttendanceTable from '@/components/AttendanceTable'
import AttendanceChart from '@/components/AttendanceChart'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Layout from '@/components/common/Layout'

type Row = {
  id: string
  clock_in: string | null
  clock_out: string | null
  notes?: string | null
}

export default function Page() {
  const [rows, setRows] = useState<Row[]>([])
  const [loading, setLoading] = useState(false)
  // date range state
  const [startDate, setStartDate] = useState<string | null>(null)
  const [endDate, setEndDate] = useState<string | null>(null)

  async function fetchRows(start?: string | null, end?: string | null) {
    setLoading(true)
    const token = typeof window !== 'undefined' ? sessionStorage.getItem('token') : null
    const qs = new URLSearchParams()
    if (start) qs.set('start', start)
    if (end) qs.set('end', end)
    const url = '/api/attendance/v1/list' + (qs.toString() ? `?${qs.toString()}` : '')
    try {
      const res = await fetch(url, { headers: token ? { Authorization: `Bearer ${token}` } : undefined })
      const data = await res.json()
      setRows(data.rows || [])
    } catch (e) {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // initial load
    fetchRows()
  }, [])

  const applyFilter = () => {
    fetchRows(startDate, endDate)
  }

  const clearFilter = () => {
    setStartDate(null)
    setEndDate(null)
    fetchRows()
  }

  const totalDays = rows.length
  const totalHours = rows.reduce((acc, r) => {
    if (!r.clock_in) return acc
    const inD = new Date(r.clock_in)
    const outD = r.clock_out ? new Date(r.clock_out) : null
    const hours = outD ? Math.max(0, (outD.getTime() - inD.getTime()) / (1000 * 60 * 60)) : 0
    return acc + hours
  }, 0)

  return (
        <Layout showLogout showNavigation={true} menuItems={[
      {
        name:'Home',
        url:'/employee'
      },
      {
        name:'Attendance',
        url:'/employee/attendance'
      }
    ]}>
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="col-span-2 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Days Recorded</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold">{totalDays}</div>
              <div className="text-sm text-muted-foreground">Total days with records</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Total Hours</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold">{totalHours.toFixed(1)}</div>
              <div className="text-sm text-muted-foreground">Hours logged (approx)</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Filter</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={startDate || ''}
                    onChange={(e) => setStartDate(e.target.value || null)}
                    className="rounded-md border px-2 py-1"
                  />
                  <input
                    type="date"
                    value={endDate || ''}
                    onChange={(e) => setEndDate(e.target.value || null)}
                    className="rounded-md border px-2 py-1"
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={applyFilter}>Apply</Button>
                  <Button variant="outline" onClick={clearFilter}>Clear</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <AttendanceChart rows={rows} />
        </div>

        <div>
          {loading ? (
            <div className="text-sm text-muted-foreground">Loading...</div>
          ) : (
            <AttendanceTable rows={rows} />
          )}
        </div>
      </div>

      <aside className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Quick Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground">Average hours / day</div>
            <div className="mt-2 text-xl font-medium">
              {(totalDays ? totalHours / totalDays : 0).toFixed(2)}h
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {rows.slice(0, 5).map((r) => (
                <li key={r.id} className="text-sm">
                  <div className="font-medium">{r.clock_in ? new Date(r.clock_in).toLocaleString() : '—'}</div>
                  <div className="text-xs text-muted-foreground">{r.notes || 'No notes'}</div>
                </li>
              ))}
              {rows.length === 0 && <li className="text-sm text-muted-foreground">No recent activity</li>}
            </ul>
          </CardContent>
        </Card>
      </aside>
    </div>
    </Layout>
  )
}