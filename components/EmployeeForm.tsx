"use client"

import React, { useState, useEffect } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function EmployeeForm({ open, onClose, onSaved, initial }: { open: boolean; onClose: () => void; onSaved: () => void; initial?: any }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', id_number: '', role: 'Employee', phone: '' })

  useEffect(() => {
    if (initial) {
      setForm({ name: initial.name || '', email: (initial.email || '').toLowerCase(), password: '', id_number: String(initial.id_number || ''), role: initial.role || 'Employee', phone: initial.phone || '' })
    } else {
      setForm({ name: '', email: '', password: '', id_number: '', role: 'Employee', phone: '' })
    }
  }, [initial, open])

  if (!open) return null

  const handleSave = async () => {
    try {
      if (initial && initial.id) {
        // update
        await fetch('/api/user/v1/update', { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${sessionStorage.getItem('token')}` }, body: JSON.stringify({ id: initial.id, name: form.name, email: (form.email || '').toLowerCase(), id_number: Number(form.id_number), role: form.role, phone: form.phone }) })
      } else {
        // create
        await fetch('/api/user/v1/create', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${sessionStorage.getItem('token')}` }, body: JSON.stringify({ name: form.name, email: (form.email || '').toLowerCase(), password: form.password, id_number: Number(form.id_number), role: form.role, phone: form.phone }) })
      }
      onSaved()
      onClose()
    } catch (e) {
      console.error(e)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-lg">
        <Card>
          <CardHeader>
            <CardTitle>{initial ? 'Edit Employee' : 'Add Employee'}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2">
              <input className="border rounded px-2 py-1" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input className="border rounded px-2 py-1" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              {!initial && <input className="border rounded px-2 py-1" placeholder="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />}
              <input className="border rounded px-2 py-1" placeholder="ID Number" value={form.id_number} onChange={(e) => setForm({ ...form, id_number: e.target.value })} />
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="border rounded px-2 py-1">
                <option value="Employee">Employee</option>
                <option value="Admin">Admin</option>
              </select>
              <input className="border rounded px-2 py-1" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={onClose}>Cancel</Button>
                <Button onClick={handleSave}>{initial ? 'Save' : 'Create'}</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
