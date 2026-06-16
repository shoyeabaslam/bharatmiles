"use client"

import React from 'react'
import Layout from '@/components/common/Layout'
import EmployeeTable from '@/components/EmployeeTable'

export default function Page() {
  return (
    <Layout showLogout showNavigation menuItems={[{ name: 'Admin', url: '/admin' }] }>
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold">Employees</h1>
        <EmployeeTable />
      </div>
    </Layout>
  )
}