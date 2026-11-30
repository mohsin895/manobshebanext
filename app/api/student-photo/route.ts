import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

// শুধু নিজের ডোমেইনের ছবি proxy করা হবে (অন্য সাইটের অপব্যবহার ঠেকাতে)
function isAllowedHost(host: string) {
  const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL
  let apiHost = ''
  try {
    if (apiBase) apiHost = new URL(apiBase).hostname
  } catch {}

  const extra = (process.env.STUDENT_PHOTO_ALLOWED_HOSTS ?? '')
    .split(',')
    .map(h => h.trim())
    .filter(Boolean)

  return host === apiHost || host === 'manabseba.org' || host.endsWith('.manabseba.org') || extra.includes(host)
}

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get('url')
  if (!url) return NextResponse.json({ error: 'url required' }, { status: 400 })

  let target: URL
  try {
    target = new URL(url)
  } catch {
    return NextResponse.json({ error: 'invalid url' }, { status: 400 })
  }

  if (!['http:', 'https:'].includes(target.protocol) || !isAllowedHost(target.hostname)) {
    return NextResponse.json({ error: 'host not allowed' }, { status: 403 })
  }

  try {
    const upstream = await fetch(target.toString(), { cache: 'no-store' })
    if (!upstream.ok) return NextResponse.json({ error: 'upstream failed' }, { status: 502 })

    const type = upstream.headers.get('content-type') ?? 'image/jpeg'
    if (!type.startsWith('image/')) return NextResponse.json({ error: 'not an image' }, { status: 415 })

    const buf = await upstream.arrayBuffer()
    return new NextResponse(buf, {
      headers: {
        'Content-Type': type,
        'Cache-Control': 'public, max-age=86400',
      },
    })
  } catch {
    return NextResponse.json({ error: 'fetch error' }, { status: 502 })
  }
}
