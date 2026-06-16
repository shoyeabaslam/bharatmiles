"use client"
import { useEffect, useState } from 'react'
import Layout from '@/components/common/Layout'
import WarningDialog from '@/components/WarningDialog'

export default function Page() {
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [dateString, setDateString] = useState<string>('')

  useEffect(() => {
    const d = new Date()
    setDateString(
      d.toLocaleDateString(navigator.language || 'en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    )
  }, [])

  const token = typeof window !== 'undefined' ? sessionStorage.getItem('token') : null
  const [locationEnabled, setLocationEnabled] = useState<boolean | null>(null)
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [todayRecord, setTodayRecord] = useState<any | null>(null)
  const [config, setConfig] = useState<{ office_location?: { lat:number; lng:number }, radius?: number }>({})
  const [warningOpen, setWarningOpen] = useState(false)

  useEffect(() => {
  async function checkStatus() {
      if (!token) return
      try {
        const res = await fetch('/api/attendance/v1/status', { headers: { Authorization: `Bearer ${token}` } })
        const data = await res.json()
        if (res.ok && data.today) {
          setTodayRecord(data.record || null)
        } else {
          setTodayRecord(null)
        }
      } catch (e) {}
    }
    checkStatus()
  }, [token])

  useEffect(() => {
    async function loadConfig() {
      try {
        const token = typeof window !== 'undefined' ? sessionStorage.getItem('token') : null
        const res = await fetch('/api/configuration/v1/list', { headers: token ? { Authorization: `Bearer ${token}` } : undefined })
        const data = await res.json()
        const rows = data.rows || []
        const office = rows.find((r: any) => r.key === 'office_location')
        const radiusRow = rows.find((r: any) => r.key === 'radius')
        const office_location = office ? JSON.parse(office.value) : undefined
        const radius = radiusRow ? Number(radiusRow.value) : undefined
        setConfig({ office_location, radius })
      } catch (e) {}
    }
    loadConfig()
  }, [])

  // derived states
  const punchedIn = Boolean(todayRecord && todayRecord.clock_in)
  const punchedOut = Boolean(todayRecord && todayRecord.clock_out)
  const [clockInTime, setClockInTime] = useState<string | null>(null)
  const [clockOutTime, setClockOutTime] = useState<string | null>(null)

  useEffect(() => {
    if (todayRecord) {
      try {
        setClockInTime(
          todayRecord.clock_in
            ? new Date(todayRecord.clock_in).toLocaleTimeString(navigator.language || 'en-US', {
                hour: 'numeric',
                minute: '2-digit',
                second: '2-digit',
                hour12: true,
              })
            : null
        )
      } catch (e) {
        setClockInTime(null)
      }
      try {
        setClockOutTime(
          todayRecord.clock_out
            ? new Date(todayRecord.clock_out).toLocaleTimeString(navigator.language || 'en-US', {
                hour: 'numeric',
                minute: '2-digit',
                second: '2-digit',
                hour12: true,
              })
            : null
        )
      } catch (e) {
        setClockOutTime(null)
      }
    } else {
      setClockInTime(null)
      setClockOutTime(null)
    }
  }, [todayRecord])

  useEffect(() => {
    if (!('geolocation' in navigator)) {
      setLocationEnabled(false)
      return
    }
    const onSuccess = (pos: GeolocationPosition) => {
      setLocationEnabled(true)
      setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude })
    }
    const onError = () => setLocationEnabled(false)
    navigator.geolocation.getCurrentPosition(onSuccess, onError, { enableHighAccuracy: true, timeout: 5000 })
  }, [])

  async function punch(path: string) {
    setLoading(true)
    setMessage(null)
    if (!locationEnabled) {
      setMessage('Enable GPS to punch')
      setLoading(false)
      return
    }
    // if we have office_location and radius, check distance first
    try {
      const hasCoords = !!coords && typeof coords.lat === 'number' && typeof coords.lng === 'number'
      const hasOffice = !!config.office_location && typeof config.office_location.lat === 'number' && typeof config.office_location.lng === 'number'
      const hasRadius = Number.isFinite(config.radius) && config.radius! > 0

      if (!hasCoords) {
        setMessage('Unable to determine your location. Please enable GPS and try again.')
        setLoading(false)
        return
      }

      if (hasCoords && hasOffice && hasRadius) {
        // haversine
        const toRad = (v: number) => (v * Math.PI) / 180
        const R = 6371000 // meters
  const dLat = toRad(config.office_location!.lat - coords.lat)
  const dLon = toRad(config.office_location!.lng - coords.lng)
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(toRad(coords.lat)) * Math.cos(toRad(config.office_location!.lat)) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
        const distance = R * c
        // debug
        console.debug('distance (m):', distance, 'radius (m):', config.radius)

        if (distance > (config.radius as number)) {
          setMessage(`You are ${Math.round(distance)} meters away from office; allowed radius is ${config.radius}m`)
          setWarningOpen(true)
          setLoading(false)
          return
        }
      }
    } catch (err) {
      console.error('distance check failed', err)
      // if anything fails, block punch by default to be safe
      setMessage('Unable to validate location. Please try again.')
      setLoading(false)
      return
    }
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' }
      if (token) headers['Authorization'] = `Bearer ${token}`
      const res = await fetch(`/api/attendance/v1/${path}`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ location: coords || {} })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed')
      setMessage('Success')
      // API returns the attendance row; update UI state
      if (path === 'punch-in') {
        setTodayRecord(data)
      } else if (path === 'punch-out') {
        setTodayRecord(data)
      }
    } catch (err: any) {
      setMessage(err.message || 'Error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout showLogout showNavigation={true} menuItems={[
      {
        name:'Home',
        url:'/employee'
      },
      {
        name:'Attendance',
        url:'/employee/attendance'
      }
    ]}>
      <div className="relative mx-auto max-w-md">
        <div className="absolute inset-0 -z-10 rounded-3xl bg-primary/10 blur-3xl" />

        <div className="overflow-hidden rounded-3xl border bg-card/80 backdrop-blur-xl shadow-md">

          <div className="border-b px-6 py-5">
            <h1 className="text-xl font-bold">Bharat Miles</h1>
            <p className="text-sm text-muted-foreground">Attendance & Workforce Tracking</p>
          </div>

          <div className="px-6 py-10 text-center">
            <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-green-500/10 px-3 py-1 text-sm font-medium text-green-600">
              <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
              Ready For Check-In
            </div>

            <div className="mt-4 text-lg text-muted-foreground">{dateString}</div>
          </div>

          <div className="space-y-6 px-6 pb-6">
            <div className="space-y-4">
              <button
                onClick={() => punch('punch-in')}
                disabled={loading || punchedIn}
                className="h-14 w-full rounded-2xl bg-green-600 text-white font-semibold transition-all hover:scale-[1.02] hover:bg-green-700 active:scale-[0.98] disabled:opacity-50"
              >
                {loading ? 'Processing...' : punchedIn ? 'Already punched in' : 'Punch In'}
              </button>

              <button
                onClick={() => punch('punch-out')}
                disabled={loading || !punchedIn || punchedOut}
                className="h-14 w-full rounded-2xl border bg-background font-semibold transition-all hover:bg-accent active:scale-[0.98] disabled:opacity-50"
              >
                {loading ? 'Processing...' : punchedOut ? 'Already punched out' : 'Punch Out'}
              </button>
            </div>

            <div className="space-y-3 text-sm text-muted-foreground">
              {!punchedIn && <div className="rounded-xl border bg-slate-50 px-4 py-3 text-center">Not punched yet</div>}
              {punchedIn && !punchedOut && (
                <div className="rounded-xl border bg-yellow-50 px-4 py-3 text-center">Punched in at {clockInTime || '—'}</div>
              )}
              {punchedOut && <div className="rounded-xl border bg-green-50 px-4 py-3 text-center">Punched out at {clockOutTime || '—'}</div>}

              {message && (
                <div className="rounded-xl border bg-orange-200 px-4 py-3 text-center text-sm">{message}</div>
              )}
            </div>
          </div>
        </div>
      </div>
  <WarningDialog open={warningOpen} title="Out of range" description={`You are outside the allowed ${config.radius ?? 'configured'} meters radius. Move closer to the office to punch in/out.`} onClose={() => setWarningOpen(false)} />
    </Layout>
  )
}