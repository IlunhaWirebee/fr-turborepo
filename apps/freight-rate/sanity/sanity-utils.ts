import { createClient } from 'next-sanity';
import type { SanityClient } from '@sanity/client';
import type { SanityStegaClient } from '@sanity/client/stega';
import imageUrlBuilder from '@sanity/image-url';

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || '';
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || '';
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || '';

// Explicit annotation avoids TS emitting a non-portable inferred type (e.g. via Bun's .bun store path).
export const sanityClient: SanityClient | SanityStegaClient = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true,
});

const builder = imageUrlBuilder(sanityClient);

export function urlFor(source) {
  return builder.image(source);
}
