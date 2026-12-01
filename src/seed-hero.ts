// Puts the built-in hero photos into Settings → Homepage. Run: npm run seed:hero (does nothing if the list already has images).
import { getPayload } from 'payload'
import config from '@payload-config'
import path from 'path'

const PHOTOS = [
  ['hero.jpg', 'Construction workers in safety helmets on site'],
  ['industrial.jpg', 'Industrial plant'],
  ['meeting.jpg', 'A compliance team in a meeting'],
  ['handshake.jpg', 'Business partners shaking hands'],
]

const payload = await getPayload({ config })
const home = await payload.findGlobal({ slug: 'homepage' })
if (home.heroImages?.length) {
  payload.logger.info('Homepage already has hero images, skipping')
} else {
  const heroImages = []
  for (const [file, alt] of PHOTOS) {
    const m = await payload.create({ collection: 'media', data: { alt }, filePath: path.resolve(process.cwd(), 'public/images', file) })
    heroImages.push({ image: m.id })
  }
  await payload.updateGlobal({ slug: 'homepage', data: { heroImages } })
  payload.logger.info('Added hero images')
}
