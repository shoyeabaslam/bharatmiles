"use client"

import React from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'

export default function TopPerformers({ rows }: { rows: Array<any> | null }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Performers (30 days)</CardTitle>
      </CardHeader>
      <CardContent>
        {!rows && <div>Loading...</div>}
        {rows && rows.length === 0 && <div className="text-sm text-muted-foreground">No data</div>}
        {rows && rows.length > 0 && (
          <ol className="list-decimal pl-5">
            {rows.map((r: any) => (
              <li key={r.id} className="mb-2">
                <div className="font-medium">{r.name} <span className="text-xs text-muted-foreground">({r.email})</span></div>
                <div className="text-sm text-muted-foreground">{r.days_worked} days · {parseFloat(r.total_hours).toFixed(2)} hrs</div>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  )
}
