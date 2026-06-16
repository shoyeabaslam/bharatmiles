"use client"

import React, { useEffect, useState } from 'react'
import Layout from '@/components/common/Layout'
import AdminStats from '@/components/AdminStats'
import TopPerformers from '@/components/TopPerformers'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'

export default function AdminPage() {
  const [overview, setOverview] = useState<any | null>(null)
  const [top, setTop] = useState<any[] | null>(null)

  useEffect(() => {
    const token = typeof window !== 'undefined' ? sessionStorage.getItem('token') : null
    fetch('/api/admin/overview', { headers: token ? { Authorization: `Bearer ${token}` } : undefined })
      .then((r) => r.json())
      .then((d) => setOverview(d))
      .catch(() => {})

    fetch('/api/admin/top-performers', { headers: token ? { Authorization: `Bearer ${token}` } : undefined })
      .then((r) => r.json())
      .then((d) => setTop(d.rows || []))
      .catch(() => {})
  }, [])

  return (
    <Layout showLogout showNavigation menuItems={[{ name: 'Admin', url: '/admin' },{ name: 'Employees', url: '/admin/employees' },{name: 'Configurations', url: '/admin/configurations'}] }>
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">Admin Dashboard</h1>

        <AdminStats stats={overview} />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Company Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 bg-linear-to-br from-primary/10 to-secondary/10 rounded-lg flex items-center justify-center text-muted-foreground">
                  Placeholder chart area (add Chart.js for interactive visuals)
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Late Check-ins</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-semibold">12</div>
                      <div className="text-sm text-muted-foreground">In last 30 days</div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Avg Check-in Time</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-semibold">09:18 AM</div>
                      <div className="text-sm text-muted-foreground">Company average</div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </div>

          <div>
            <TopPerformers rows={top} />
          </div>
        </div>
      </div>
    </Layout>
  )
}