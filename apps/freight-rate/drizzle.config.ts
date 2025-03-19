import { type Config } from 'drizzle-kit';

export default {
  schema: './src/server/db/schema.ts',
  out: './src/server/db/migrations',
  dialect: 'mysql',
  dbCredentials: {
    url: process.env.NEXT_PRIVATE_DRIZZLE_DATABASE_URL as string,
  },
} satisfies Config;
