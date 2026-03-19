import { client } from './client'
import type { QueryParams } from 'next-sanity'

export async function sanityFetch<T>({
  query,
  params = {},
  tags = [],
}: {
  query: string
  params?: QueryParams
  tags?: string[]
}): Promise<T> {
  try {
    return await client.fetch<T>(query, params, {
      next: {
        revalidate: 60,
        tags: ['sanity', ...tags],
      },
    })
  } catch (error) {
    console.error('[sanityFetch] Failed to fetch content:', {
      tags,
      error: error instanceof Error ? error.message : error,
    })
    throw new Error(
      `Failed to load content${tags.length > 0 ? ` (${tags.join(', ')})` : ''}.`,
      { cause: error }
    )
  }
}
