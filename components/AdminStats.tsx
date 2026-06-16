"use client"

import React from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'

export default function AdminStats({ stats }: { stats: { totalEmployees: number; activeToday: number; avgHours: number; missingPunchOuts: number } | null }) {
  if (!stats) return (
    <Card>
      <CardHeader>
        <CardTitle>Overview</CardTitle>
      </CardHeader>
      <CardContent>Loading...</CardContent>
    </Card>
  )

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
      <Card>
        <CardHeader>
          <CardTitle>Employees</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-semibold">{stats.totalEmployees}</div>
          <div className="text-sm text-muted-foreground">Total employees</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Active Today</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-semibold">{stats.activeToday}</div>
          <div className="text-sm text-muted-foreground">Employees who punched in today</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Avg Hours (30d)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-semibold">{stats.avgHours.toFixed(2)}</div>
          <div className="text-sm text-muted-foreground">Avg hours per employee (30d)</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Missing Outs</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-semibold">{stats.missingPunchOuts}</div>
          <div className="text-sm text-muted-foreground">Open shifts without clock out (today)</div>
        </CardContent>
      </Card>
    </div>
  )
}
