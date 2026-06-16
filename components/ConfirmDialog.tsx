"use client"

import React from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function ConfirmDialog({ open, title = 'Are you sure?', description, onConfirm, onCancel, confirmLabel = 'Confirm', cancelLabel = 'Cancel' }: {
  open: boolean
  title?: string
  description?: string
  onConfirm: () => void
  onCancel: () => void
  confirmLabel?: string
  cancelLabel?: string
}) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-md p-4">
        <Card>
          <CardHeader>
            <CardTitle>{title}</CardTitle>
          </CardHeader>
          <CardContent>
            {description && <div className="mb-4 text-sm text-muted-foreground">{description}</div>}
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={onCancel}>{cancelLabel}</Button>
              <Button variant="destructive" onClick={onConfirm}>{confirmLabel}</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
