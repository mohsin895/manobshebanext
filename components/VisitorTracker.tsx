'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? ''

// যেসব পেজ গণনা হবে না
const SKIP_PREFIXES = ['/auth', '/donor']

export default function VisitorTracker() {
  const pathname = usePathname()

  useEffect(() => {
    if (!pathname || SKIP_PREFIXES.some((p) => pathname.startsWith(p))) return

    // referrer শুধু সাইটে প্রথম ঢোকার সময় পাঠানো হবে, নিজের সাইটের হলে নয়
    let referrer = ''
    try {
      if (!sessionStorage.getItem('vt_ref_sent')) {
        sessionStorage.setItem('vt_ref_sent', '1')
        const ref = document.referrer
        if (ref && new URL(ref).hostname !== window.location.hostname) referrer = ref
      }
    } catch {}

    fetch(`${API_BASE_URL}/track-visit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ page: pathname, referrer: referrer || null }),
      keepalive: true,
    }).catch(() => {})
  }, [pathname])

  return null
}
