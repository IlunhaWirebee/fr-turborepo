import { defineConfig } from 'sanity';
import { deskTool } from 'sanity/desk';
import schemas from './sanity/schemas';
import { table } from '@sanity/table';

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || '';
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || '';
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || '';

const config = defineConfig({
  projectId,
  dataset,
  apiVersion,
  basePath: '/admin-cms',
  useCdn: false,
  plugins: [deskTool(), table()] as any,
  schema: { types: schemas } as any,
});
export default config;
