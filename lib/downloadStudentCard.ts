// ছাত্র/ছাত্রীর ফটো কার্ড PNG আকারে ডাউনলোড করার ইউটিলিটি (কোনো এক্সটার্নাল প্যাকেজ লাগে না)

export type StudentCardData = {
  name: string
  fatherName: string
  institutionName: string
  rollNumber: string
  className: string
  upazila: string
  category: 'talent-pool' | 'general'
  photo: string
  meritPosition: string
  marks: string
}

const W = 315 // কার্ডের বেস প্রস্থ (CSS px)
const PAD = 12
const SCALE = 3 // আউটপুট শার্প করার জন্য ৩x

function getFont(className: string, fallback: string) {
  const el = document.createElement('span')
  el.className = className
  el.style.position = 'absolute'
  el.style.visibility = 'hidden'
  document.body.appendChild(el)
  const family = getComputedStyle(el).fontFamily || fallback
  document.body.removeChild(el)
  return family
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise(resolve => {
    const img = new window.Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

// ফটো blob হিসেবে আনা হয় যাতে canvas "tainted" না হয়।
// আগে সরাসরি চেষ্টা, না হলে নিজের সার্ভারের proxy (/api/student-photo) দিয়ে
async function loadPhoto(src: string): Promise<HTMLImageElement | null> {
  const abs = new URL(src, window.location.origin).toString()
  const candidates = [abs, `/api/student-photo?url=${encodeURIComponent(abs)}`]

  for (const candidate of candidates) {
    try {
      const res = await fetch(candidate, { mode: 'cors' })
      if (!res.ok) continue
      const blob = await res.blob()
      if (!blob.type.startsWith('image/')) continue
      const url = URL.createObjectURL(blob)
      const img = await loadImage(url)
      if (img) return img
    } catch {
      // পরের পদ্ধতি চেষ্টা করা হবে
    }
  }
  return null
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/)
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    const test = line ? `${line} ${w}` : w
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = w
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  return lines
}

function cardPath(ctx: CanvasRenderingContext2D, w: number, h: number, tl: number, tr: number, br: number, bl: number) {
  ctx.beginPath()
  ctx.moveTo(tl, 0)
  ctx.lineTo(w - tr, 0)
  ctx.quadraticCurveTo(w, 0, w, tr)
  ctx.lineTo(w, h - br)
  ctx.quadraticCurveTo(w, h, w - br, h)
  ctx.lineTo(bl, h)
  ctx.quadraticCurveTo(0, h, 0, h - bl)
  ctx.lineTo(0, tl)
  ctx.quadraticCurveTo(0, 0, tl, 0)
  ctx.closePath()
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

export async function downloadStudentCard(student: StudentCardData) {
  if (document.fonts?.ready) await document.fonts.ready

  const sans = getFont('font-bn', 'sans-serif')
  const serif = getFont('font-bn-serif', 'serif')

  const [photo, iconPos, iconCat, iconMarks] = await Promise.all([loadPhoto(student.photo), loadImage('/s3.svg'), loadImage('/s2.svg'), loadImage('/s1.svg')])

  const categoryLabel = student.category === 'talent-pool' ? 'ট্যালেন্টপুল' : 'সাধারণ'

  const details: [string, string][] = [
    ['রোল নম্বর', student.rollNumber],
    ['শ্রেণি', student.className],
    ['পিতা', student.fatherName],
    ['বিদ্যালয়', student.institutionName],
    ['উপজেলা', student.upazila],
  ]

  // প্রথমে একটি অস্থায়ী canvas দিয়ে লাইন র‍্যাপ করে উচ্চতা হিসাব করা হয়
  const measure = document.createElement('canvas').getContext('2d')!
  const innerW = W - PAD * 2
  measure.font = `500 16px ${serif}`
  const detailLines = details.map(([l, v]) => wrapText(measure, `${l}: ${v}`, innerW))
  const totalDetailLines = detailLines.reduce((s, l) => s + l.length, 0)
  measure.font = `500 20px ${sans}`
  const nameLines = wrapText(measure, student.name, innerW)

  const AVATAR = 248
  const avatarTop = PAD
  const badgeTop = avatarTop + AVATAR + 16
  const BADGE_H = 84
  const nameTop = badgeTop + BADGE_H + 16
  const detailsTop = nameTop + nameLines.length * 28 + 12
  const H = Math.ceil(detailsTop + totalDetailLines * 24 + PAD + 8)

  const canvas = document.createElement('canvas')
  canvas.width = W * SCALE
  canvas.height = H * SCALE
  const ctx = canvas.getContext('2d')!
  ctx.scale(SCALE, SCALE)
  ctx.textBaseline = 'middle'

  // ব্যাকগ্রাউন্ড (কার্ডের আকৃতি অনুযায়ী)
  cardPath(ctx, W, H, 24, 200, 24, 24)
  ctx.fillStyle = '#E7EEFE'
  ctx.fill()

  // অবতার + গ্রেডিয়েন্ট রিং
  const cx = W / 2
  const cy = avatarTop + AVATAR / 2
  const grad = ctx.createLinearGradient(cx + AVATAR / 2, cy - AVATAR / 2, cx - AVATAR / 2, cy + AVATAR / 2)
  grad.addColorStop(0, '#3FC2AC')
  grad.addColorStop(0.5, '#4A4DE1')
  grad.addColorStop(1, '#FE4711')
  ctx.beginPath()
  ctx.arc(cx, cy, AVATAR / 2, 0, Math.PI * 2)
  ctx.fillStyle = grad
  ctx.fill()

  const inner = AVATAR / 2 - 3
  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, cy, inner, 0, Math.PI * 2)
  ctx.clip()
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(cx - inner, cy - inner, inner * 2, inner * 2)
  if (photo) {
    // object-fit: cover
    const ratio = Math.max((inner * 2) / photo.width, (inner * 2) / photo.height)
    const dw = photo.width * ratio
    const dh = photo.height * ratio
    ctx.drawImage(photo, cx - dw / 2, cy - dh / 2, dw, dh)
  } else {
    ctx.fillStyle = '#4A4DE1'
    ctx.font = `600 90px ${sans}`
    ctx.textAlign = 'center'
    ctx.fillText(student.name.trim().charAt(0), cx, cy)
  }
  ctx.restore()

  // ইনফো ব্যাজ বক্স
  ctx.fillStyle = '#FAFBFF'
  roundRect(ctx, PAD, badgeTop, innerW, BADGE_H, 8)
  ctx.fill()
  ctx.strokeStyle = '#E5E7EB'
  ctx.lineWidth = 1
  ctx.stroke()

  const colW = (innerW - 24) / 3
  const badges: [HTMLImageElement | null, string, string][] = [
    [iconPos, `মেধাস্থান-${student.meritPosition}`, '#4A4DE1'],
    [iconCat, categoryLabel, '#FE4711'],
    [iconMarks, `প্রাপ্ত নম্বর: ${student.marks}`, '#4A4DE1'],
  ]
  badges.forEach(([icon, label, color], i) => {
    const colX = PAD + 12 + i * colW
    const mid = colX + colW / 2
    if (icon) ctx.drawImage(icon, mid - 16, badgeTop + 12, 32, 32)
    ctx.fillStyle = color
    ctx.font = `500 13px ${sans}`
    ctx.textAlign = 'center'
    const lines = wrapText(ctx, label, colW - 6)
    lines.slice(0, 2).forEach((ln, li) => ctx.fillText(ln, mid, badgeTop + 56 + li * 15))
    if (i < 2) {
      ctx.fillStyle = '#E5E7EB'
      ctx.fillRect(colX + colW + 0.5, badgeTop + 8, 1, BADGE_H - 16)
    }
  })

  // নাম
  ctx.fillStyle = '#1C1D4A'
  ctx.textAlign = 'left'
  ctx.font = `500 20px ${sans}`
  nameLines.forEach((ln, i) => ctx.fillText(ln, PAD, nameTop + 14 + i * 28))

  // বিবরণ
  ctx.font = `500 16px ${serif}`
  let y = detailsTop + 12
  detailLines.forEach(lines => {
    lines.forEach(ln => {
      ctx.fillText(ln, PAD, y)
      y += 24
    })
  })

  const blob: Blob | null = await new Promise(res => canvas.toBlob(res, 'image/png'))
  if (!blob) throw new Error('image generate failed')

  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${student.name}-${student.rollNumber}.png`.replace(/\s+/g, '_')
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}
