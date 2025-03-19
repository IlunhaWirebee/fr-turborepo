import { Client } from '@planetscale/database';
import { drizzle } from 'drizzle-orm/planetscale-serverless';

import * as schema from './schema';

export const db = drizzle(
  new Client({
    url: process.env.NEXT_PRIVATE_DRIZZLE_DATABASE_URL,
  }).connection(),
  { schema },
);
