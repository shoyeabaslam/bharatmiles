"use client"

import React from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function WarningDialog({ open, title = 'Out of range', description, onClose }: {
  open: boolean
  title?: string
  description?: string
  onClose: () => void
}) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-md p-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-yellow-700">{title}</CardTitle>
          </CardHeader>
          <CardContent>
            {description && <div className="mb-4 text-sm text-muted-foreground">{description}</div>}
            <div className="flex justify-end">
              <Button variant="outline" onClick={onClose}>OK</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
