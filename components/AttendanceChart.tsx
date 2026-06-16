"use client"

import React from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'

type Row = {
  id: string
  clock_in: string | null
  clock_out: string | null
}

function computeHours(rows: Row[]) {
  // group by date
  const map = new Map<string, number>()
  rows.forEach((r) => {
    if (!r.clock_in) return
    const inD = new Date(r.clock_in)
    const outD = r.clock_out ? new Date(r.clock_out) : null
    const dateKey = inD.toLocaleDateString()
    const hours = outD ? Math.max(0, (outD.getTime() - inD.getTime()) / (1000 * 60 * 60)) : 0
    map.set(dateKey, (map.get(dateKey) || 0) + hours)
  })
  const items = Array.from(map.entries()).map(([date, hours]) => ({ date, hours }))
  items.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  return items
}

export default function AttendanceChart({ rows }: { rows: Row[] }) {
  const items = computeHours(rows)
  const max = Math.max(1, ...items.map((i) => i.hours))

  return (
    <Card>
      <CardHeader>
        <CardTitle>Hours (recent)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-end gap-2 h-40">
          {items.length === 0 && <div className="text-sm text-muted-foreground">No data</div>}
          {items.map((it) => {
            const height = (it.hours / max) * 100
            return (
              <div key={it.date} className="flex-1 text-center">
                <div className="mx-auto w-6">
                  <div
                    title={`${it.hours.toFixed(2)} hours`}
                    className="mx-auto w-6 rounded-t-md bg-primary"
                    style={{ height: `${height}%` }}
                  />
                </div>
                <div className="mt-2 text-xs text-muted-foreground">{it.date}</div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
