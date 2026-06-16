"use client"

import React from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'

type Row = {
  id: string
  clock_in: string | null
  clock_out: string | null
  notes?: string | null
}

export default function AttendanceTable({ rows }: { rows: Row[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Attendance Records</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full table-auto">
            <thead>
              <tr className="text-left text-sm text-muted-foreground">
                <th className="px-2 py-2">Date</th>
                <th className="px-2 py-2">Clock In</th>
                <th className="px-2 py-2">Clock Out</th>
                <th className="px-2 py-2">Notes</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const inDate = r.clock_in ? new Date(r.clock_in) : null
                const outDate = r.clock_out ? new Date(r.clock_out) : null
                return (
                  <tr key={r.id} className="border-t">
                    <td className="px-2 py-3 align-top">
                      {inDate ? inDate.toLocaleDateString() : '-'}
                    </td>
                    <td className="px-2 py-3 align-top">
                      {inDate ? inDate.toLocaleTimeString() : '-'}
                    </td>
                    <td className="px-2 py-3 align-top">
                      {outDate ? outDate.toLocaleTimeString() : '-'}
                    </td>
                    <td className="px-2 py-3 align-top text-sm text-muted-foreground">
                      {r.notes || '-'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}
