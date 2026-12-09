import { ZipArchive } from 'archiver'
import { Writable } from 'stream'

export async function POST(request: Request) {
  const body = (await request.json()) as { pngs?: unknown }
  const { pngs } = body

  if (!Array.isArray(pngs) || pngs.length === 0) {
    return Response.json({ error: 'pngs array is required' }, { status: 400 })
  }

  const chunks: Buffer[] = []
  const output = new Writable({
    write(chunk: unknown, _enc: unknown, cb: () => void) {
      chunks.push(Buffer.from(chunk as Buffer))
      cb()
    },
  })

  const archive = new ZipArchive({ zlib: { level: 6 } })

  await new Promise<void>((resolve, reject) => {
    archive.on('error', reject)
    archive.pipe(output)
    output.on('finish', resolve)

    pngs.forEach((dataUrl: unknown, i: number) => {
      if (typeof dataUrl === 'string') {
        const base64 = dataUrl.replace(/^data:image\/\w+;base64,/, '')
        const buf = Buffer.from(base64, 'base64')
        archive.append(buf, { name: `slide-${String(i + 1).padStart(2, '0')}.png` })
      }
    })

    archive.finalize()
  })

  const zipBuffer = Buffer.concat(chunks)

  return new Response(zipBuffer, {
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': 'attachment; filename="carousel.zip"',
    },
  })
}
