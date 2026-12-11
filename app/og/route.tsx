import { readFile } from 'fs/promises'
import { ImageResponse } from 'next/og'
import path from 'path'
import sharp from 'sharp'

import { isSigned } from '@/lib/og/url'

// The picture shown when a page is shared in WhatsApp, Discord and the like.
export const runtime = 'nodejs'

const root = process.cwd()
const cream = '#f8f1e5'
const brown = '#2a211a'
const gold = '#a8781f'

// Only pictures from the website's own folders are read.
async function readPhoto(source: string) {
  try {
    const pathname = decodeURIComponent(new URL(source, 'http://local').pathname)
    if (!pathname.startsWith('/api/media/file/')) return null
    const photo = await sharp(path.join(root, 'media', path.basename(pathname)))
      .rotate()
      .resize(560, 630, { fit: 'cover', position: 'attention' })
      .jpeg({ quality: 90 })
      .toBuffer()
    return `data:image/jpeg;base64,${photo.toString('base64')}`
  } catch {
    return null
  }
}

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams
  const title = query.get('t') || ''
  const image = query.get('i') || ''
  if (!isSigned(title, image, query.get('s') || '')) return new Response('Not found', { status: 404 })

  const [serif, sans, mark, photo] = await Promise.all([
    readFile(path.join(root, 'lib/og/cormorant-600.woff')),
    readFile(path.join(root, 'lib/og/mulish-600.woff')),
    readFile(path.join(root, 'public/icon-512.png')),
    readPhoto(image)
  ])
  const logo = `data:image/png;base64,${mark.toString('base64')}`
  const size = title.length <= 24 ? 84 : title.length <= 42 ? 70 : 56
  const align = photo ? 'flex-start' : 'center'

  const card = new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: cream, fontFamily: 'Mulish' }}>
        {photo ? <img src={photo} width={560} height={630} style={{ position: 'absolute', top: 0, right: 0 }} /> : null}
        {photo ? <div style={{ position: 'absolute', top: 0, left: 640, width: 220, height: 630, display: 'flex', backgroundImage: `linear-gradient(90deg, ${cream} 0%, rgba(248,241,229,0) 100%)` }} /> : null}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: align, width: photo ? 700 : 1200, height: 630, padding: '56px 64px' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <img src={logo} width={104} height={104} />
            <div style={{ display: 'flex', marginLeft: 16, fontFamily: 'Cormorant', fontSize: 36, letterSpacing: 6, color: brown }}>KATHARA NOVA</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: align }}>
            <div style={{ display: 'flex', width: 96, height: 4, borderRadius: 2, marginBottom: 28, backgroundImage: 'linear-gradient(90deg, #e8c46a, #a8781f)' }} />
            <div style={{ display: 'flex', maxWidth: photo ? 560 : 960, textAlign: photo ? 'left' : 'center', fontFamily: 'Cormorant', fontSize: size, lineHeight: 1.08, color: brown }}>{title}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', fontSize: 22, color: '#6f5f4d' }}>
            <div style={{ display: 'flex', color: gold }}>katharanova.nl</div>
            <div style={{ display: 'flex', margin: '0 14px' }}>·</div>
            <div style={{ display: 'flex' }}>Heling &amp; bewustwording</div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Cormorant', data: serif, weight: 600, style: 'normal' },
        { name: 'Mulish', data: sans, weight: 600, style: 'normal' }
      ]
    }
  )

  // WhatsApp drops large preview pictures, so send a small JPEG.
  const jpeg = await sharp(Buffer.from(await card.arrayBuffer())).jpeg({ quality: 86, mozjpeg: true }).toBuffer()

  return new Response(new Uint8Array(jpeg), {
    headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=86400' }
  })
}
