'use client'

import Link from 'next/link'
import { ReactNode, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '../ui/button'

type MenuItem = {
  name: string
  url: string
}

type LayoutProps = {
  children: ReactNode
  showNavigation?: boolean
  menuItems?: MenuItem[]
  showLogout?: boolean
}

const Layout = ({
  children,
  showNavigation = false,
  menuItems = [],
  showLogout = false,
}: LayoutProps) => {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }

    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const handleLogout = () => {
    try {
      sessionStorage.removeItem('token')
      sessionStorage.removeItem('user')
    } catch (e) {}

    setOpen(false)
    router.push('/')
  }

  return (
    <div className="min-h-screen bg-background">
      <nav className="fixed inset-x-0 top-0 z-50 border-b bg-background/80 backdrop-blur-md">
        <div className="flex h-16 w-full  items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">
              BM
            </div>

            <div className="hidden sm:block">
              <div className="font-semibold tracking-tight">
                Bharat Miles
              </div>
              <div className="text-xs text-muted-foreground">
                Attendance & Tracking
              </div>
            </div>
          </Link>

          <div className="hidden items-center gap-2 sm:flex">
            {showNavigation &&
              menuItems.map((item) => (
                <Link
                  key={item.url}
                  href={item.url}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                  {item.name}
                </Link>
              ))}

            {showLogout && (
              <Button variant="outline" onClick={handleLogout}>
                Logout
              </Button>
            )}
          </div>

          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex items-center rounded-md p-2 text-muted-foreground hover:bg-accent sm:hidden"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              className="h-6 w-6"
            >
              {open ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>
      </nav>

      <div
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 sm:hidden ${
          open
            ? 'opacity-100 pointer-events-auto'
            : 'pointer-events-none opacity-0'
        }`}
        onClick={() => setOpen(false)}
      />

      <div
        className={`fixed right-0 top-0 z-50 h-screen w-[280px] border-l bg-background shadow-2xl transition-transform duration-300 ease-in-out sm:hidden ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b p-5">
            <div>
              <div className="font-semibold">Bharat Miles</div>
              <div className="text-xs text-muted-foreground">
                Attendance & Tracking
              </div>
            </div>

            <button
              onClick={() => setOpen(false)}
              className="rounded-md p-2 hover:bg-accent"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            <div className="flex flex-col gap-2">
              {showNavigation &&
                menuItems.map((item) => (
                  <Link
                    key={item.url}
                    href={item.url}
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-4 py-3 text-sm font-medium transition hover:bg-accent"
                  >
                    {item.name}
                  </Link>
                ))}
            </div>
          </div>

          {showLogout && (
            <div className="border-t p-4">
              <Button
                variant="outline"
                className="w-full"
                onClick={handleLogout}
              >
                Logout
              </Button>
            </div>
          )}
        </div>
      </div>

      <main className="min-h-screen w-full px-4 pb-6 pt-24 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  )
}

export default Layout