import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';
import { getServerEnv } from '@/lib/env';

type Db = ReturnType<typeof drizzle<typeof schema>>;

const globalForDb = globalThis as unknown as {
  __origenMatesPgClient?: ReturnType<typeof postgres>;
  __origenMatesDb?: Db;
};

export function getDb(): Db {
  if (!globalForDb.__origenMatesDb) {
    const env = getServerEnv();
    globalForDb.__origenMatesPgClient = postgres(env.DATABASE_URL, {
      prepare: false,
      max: 1,
    });
    globalForDb.__origenMatesDb = drizzle(globalForDb.__origenMatesPgClient, { schema });
  }
  return globalForDb.__origenMatesDb;
}
