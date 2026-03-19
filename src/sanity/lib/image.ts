import createImageUrlBuilder from '@sanity/image-url'
import { dataset, projectId } from '../env'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const builder = createImageUrlBuilder({ projectId, dataset } as any)

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function urlFor(source: any) {
  // Force browser-friendly output (avoids unsupported source formats like HEIC)
  // Use fit('crop') by default so width+height calls crop to fill (respecting hotspot)
  // instead of letterboxing with fit('clip')
  return builder.image(source).auto('format').fit('crop')
}
