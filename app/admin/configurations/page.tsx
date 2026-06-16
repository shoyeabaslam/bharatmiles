"use client"

import React, { useEffect, useState } from 'react'
import Layout from '@/components/common/Layout'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import ConfirmDialog from '@/components/ConfirmDialog'
import { useToast, ToastProvider } from '@/components/ui/toast'

export default function ConfigPage() {
  const [rows, setRows] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [openForm, setOpenForm] = useState(false)
  const [edit, setEdit] = useState<any | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [toDelete, setToDelete] = useState<number | null>(null)
  const [keyVal, setKeyVal] = useState({ key: '', value: '' })

  async function fetchRows() {
    setLoading(true)
    try {
  const token = typeof window !== 'undefined' ? sessionStorage.getItem('token') : null
  const res = await fetch('/api/configuration/v1/list', { headers: token ? { Authorization: `Bearer ${token}` } : undefined })
      const data = await res.json()
      setRows(data.rows || [])
    } catch (e) {}
    setLoading(false)
  }

  useEffect(() => { fetchRows() }, [])

  const { show, ToastElement } = useToast()

  const openAdd = () => { setEdit(null); setKeyVal({ key: '', value: '' }); setOpenForm(true) }

  const save = async () => {
    try {
      const token = sessionStorage.getItem('token')
      if (edit && edit.id) {
        await fetch('/api/configuration/v1/update', { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: token ? `Bearer ${token}` : '' }, body: JSON.stringify({ id: edit.id, key: keyVal.key, value: keyVal.value }) })
      } else {
        await fetch('/api/configuration/v1/create', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: token ? `Bearer ${token}` : '' }, body: JSON.stringify({ key: keyVal.key, value: keyVal.value }) })
      }
      setOpenForm(false)
      fetchRows()
    } catch (e) {}
  }

  const handleDelete = (id: number) => { setToDelete(id); setConfirmOpen(true) }
  const doDelete = async () => {
    if (!toDelete) return
    const token = sessionStorage.getItem('token')
    await fetch('/api/configuration/v1/delete', { method: 'DELETE', headers: { 'Content-Type': 'application/json', Authorization: token ? `Bearer ${token}` : '' }, body: JSON.stringify({ id: toDelete }) })
    setConfirmOpen(false)
    fetchRows()
  }

  return (
    <ToastProvider>
      <Layout showNavigation showLogout menuItems={[{ name: 'Admin', url: '/admin' }] }>
        <div className="space-y-4">
          {ToastElement}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Configurations</h1>
      <div className="flex gap-2">
            <Button onClick={openAdd}>Add</Button>
            <Button variant="outline" onClick={async () => {
              if (!('geolocation' in navigator)) {
        show({ title: 'Geolocation', description: 'Geolocation not supported in this browser' })
                return
              }
              try {
                const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
                  navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 10000 })
                })
                const { latitude: lat, longitude: lng } = pos.coords
                const token = sessionStorage.getItem('token')
                // store as JSON string
                await fetch('/api/configuration/v1/create', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json', Authorization: token ? `Bearer ${token}` : '' },
                  body: JSON.stringify({ key: 'office_location', value: JSON.stringify({ lat, lng }) })
                })
                fetchRows()
        show({ title: 'Location saved', description: 'Office location stored in configuration' })
              } catch (err: any) {
                console.error(err)
        show({ title: 'Location error', description: err?.message || 'Failed to get location' })
              }
            }}>Add Current Location</Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Key / Value</CardTitle>
          </CardHeader>
          <CardContent>
            {loading && <div className="text-sm text-muted-foreground">Loading...</div>}
            <div className="overflow-x-auto">
              <table className="w-full table-auto">
                <thead>
                  <tr className="text-left text-sm text-muted-foreground">
                    <th className="px-2 py-2">Key</th>
                    <th className="px-2 py-2">Value</th>
                    <th className="px-2 py-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className="border-t">
                      <td className="px-2 py-3 align-top">{r.key}</td>
                      <td className="px-2 py-3 align-top">{r.value}</td>
                      <td className="px-2 py-3 align-top">
                        <div className="flex gap-2">
                          <Button variant="outline" onClick={() => { setEdit(r); setKeyVal({ key: r.key, value: r.value }); setOpenForm(true) }}>Update</Button>
                          <Button variant="destructive" onClick={() => handleDelete(r.id)}>Delete</Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {rows.length === 0 && <tr><td colSpan={3} className="p-4 text-sm text-muted-foreground">No configurations</td></tr>}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {openForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div className="w-full max-w-md">
              <Card>
                <CardHeader>
                  <CardTitle>{edit ? 'Update' : 'Add'} Configuration</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-2">
                    <input className="border rounded px-2 py-1" placeholder="Key" value={keyVal.key} onChange={(e) => setKeyVal({ ...keyVal, key: e.target.value })} />
                    <input className="border rounded px-2 py-1" placeholder="Value" value={keyVal.value} onChange={(e) => setKeyVal({ ...keyVal, value: e.target.value })} />
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setOpenForm(false)}>Cancel</Button>
                      <Button onClick={save}>Save</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        <ConfirmDialog open={confirmOpen} title="Delete configuration" description="This will permanently remove the configuration." onConfirm={doDelete} onCancel={() => setConfirmOpen(false)} confirmLabel="Delete" cancelLabel="Cancel" />
        </div>
      </Layout>
    </ToastProvider>
  )
}
