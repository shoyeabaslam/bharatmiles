"use client"

import React, { useEffect, useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import EmployeeForm from './EmployeeForm'
import ConfirmDialog from './ConfirmDialog'

export default function EmployeeTable() {
  const [rows, setRows] = useState<any[]>([])
  const [q, setQ] = useState('')
  const [role, setRole] = useState('')
  const [loading, setLoading] = useState(false)
  const [openForm, setOpenForm] = useState(false)
  const [edit, setEdit] = useState<any | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [toDelete, setToDelete] = useState<number | null>(null)

  async function fetchRows() {
    setLoading(true)
    const token = typeof window !== 'undefined' ? sessionStorage.getItem('token') : null
    const qs = new URLSearchParams()
    if (q) qs.set('q', q)
    if (role) qs.set('role', role)
    const url = '/api/user/v1/list' + (qs.toString() ? `?${qs.toString()}` : '')
    try {
      const res = await fetch(url, { headers: token ? { Authorization: `Bearer ${token}` } : undefined })
      const data = await res.json()
      setRows(data.rows || [])
    } catch (e) {
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchRows() }, [])

  // refetch when filters change (debounced)
  useEffect(() => {
    const t = setTimeout(() => {
      fetchRows()
    }, 300)

    return () => clearTimeout(t)
  }, [q, role])

  const handleDelete = async (id: number) => {
    // open confirm dialog
    setToDelete(id)
    setConfirmOpen(true)
  }

  const doDelete = async () => {
    if (!toDelete) return
    const token = sessionStorage.getItem('token')
    await fetch('/api/user/v1/delete', { method: 'DELETE', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ id: toDelete }) })
    setConfirmOpen(false)
    setToDelete(null)
    fetchRows()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div className="flex gap-2">
          <input placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} className="border rounded px-2 py-1" />
          <select value={role} onChange={(e) => setRole(e.target.value)} className="border rounded px-2 py-1">
            <option value="">All</option>
            <option value="Employee">Employee</option>
            <option value="Admin">Admin</option>
          </select>
          <Button onClick={fetchRows}>Filter</Button>
        </div>

        <div>
          <Button onClick={() => { setEdit(null); setOpenForm(true) }}>Add New Employee</Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Employees</CardTitle>
        </CardHeader>
        <CardContent>
          {loading && <div className="text-sm text-muted-foreground">Loading...</div>}
          <div className="overflow-x-auto">
            <table className="w-full table-auto">
              <thead>
                <tr className="text-left text-sm text-muted-foreground">
                  <th className="px-2 py-2">Name</th>
                  <th className="px-2 py-2">Email</th>
                  <th className="px-2 py-2">ID</th>
                  <th className="px-2 py-2">Role</th>
                  <th className="px-2 py-2">Phone</th>
                  <th className="px-2 py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t">
                    <td className="px-2 py-3 align-top">{r.name}</td>
                    <td className="px-2 py-3 align-top">{r.email}</td>
                    <td className="px-2 py-3 align-top">{r.id_number}</td>
                    <td className="px-2 py-3 align-top">{r.role}</td>
                    <td className="px-2 py-3 align-top">{r.phone || '-'}</td>
                    <td className="px-2 py-3 align-top">
                      <div className="flex gap-2">
                        <Button variant="outline" onClick={() => { setEdit(r); setOpenForm(true) }}>Edit</Button>
                        <Button variant="destructive" onClick={() => handleDelete(r.id)}>Delete</Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {rows.length === 0 && <tr><td colSpan={6} className="p-4 text-sm text-muted-foreground">No users</td></tr>}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

  <EmployeeForm open={openForm} onClose={() => setOpenForm(false)} onSaved={() => fetchRows()} initial={edit} />
  <ConfirmDialog open={confirmOpen} title="Delete user" description="This will permanently remove the user and their data. Are you sure?" onConfirm={doDelete} onCancel={() => { setConfirmOpen(false); setToDelete(null) }} confirmLabel="Delete" cancelLabel="Cancel" />
    </div>
  )
}
