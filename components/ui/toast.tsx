import * as React from 'react'
import * as ToastPrimitive from '@radix-ui/react-toast'

type ToastProps = {
  title?: string
  description?: string
  duration?: number
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  return (
    <ToastPrimitive.Provider swipeDirection="right">
      {children}
      <Viewport />
    </ToastPrimitive.Provider>
  )
}

export function useToast() {
  const [open, setOpen] = React.useState(false)
  const [title, setTitle] = React.useState<string | undefined>()
  const [description, setDescription] = React.useState<string | undefined>()

  function show(toast: ToastProps) {
    setTitle(toast.title)
    setDescription(toast.description)
    setOpen(true)
    if (toast.duration) {
      setTimeout(() => setOpen(false), toast.duration)
    }
  }

  const ToastElement = (
    <ToastPrimitive.Root open={open} onOpenChange={setOpen} className="fixed bottom-6 right-6 z-50">
      {title && <ToastPrimitive.Title className="font-medium">{title}</ToastPrimitive.Title>}
      {description && <ToastPrimitive.Description className="text-sm">{description}</ToastPrimitive.Description>}
      <ToastPrimitive.Action altText="Close" className="sr-only" />
    </ToastPrimitive.Root>
  )

  return { show, ToastElement }
}

function Viewport() {
  return <ToastPrimitive.Viewport className="fixed bottom-0 right-0 m-6 w-90 max-w-full z-50" />
}

export default ToastProvider
