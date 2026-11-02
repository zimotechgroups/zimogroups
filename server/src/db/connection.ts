import knex, { Knex } from 'knex';
import { env } from '../config/env.js';

let dbInstance: Knex | null = null;

/**
 * Returns a singleton Knex query builder instance.
 */
export function getDb(): Knex {
  if (!dbInstance) {
    dbInstance = knex({
      client: 'pg',
      connection: env.DATABASE_URL || {
        host: env.DB_HOST,
        port: env.DB_PORT,
        database: env.DB_NAME,
        user: env.DB_USER,
        password: env.DB_PASSWORD,
        ssl: env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
      },
      pool: {
        min: 2,
        max: 10,
      },
    });
  }
  return dbInstance;
}

/**
 * Sets a custom Knex instance (used during testing with in-memory Postgres / PGlite)
 */
export function setDbForTesting(instance: Knex | null): void {
  dbInstance = instance;
}

/**
 * Runs multi-step database writes within an isolated atomic transaction.
 * Automatically commits on success, and rolls back on error.
 */
export async function runInTransaction<T>(
  callback: (trx: Knex.Transaction) => Promise<T>
): Promise<T> {
  const db = getDb();
  return db.transaction(async (trx) => {
    return callback(trx);
  });
}

/**
 * Validates database connectivity with a parameterized query.
 */
export async function checkDbConnection(): Promise<{ healthy: boolean; latencyMs?: number; error?: string }> {
  const db = getDb();
  const start = Date.now();
  try {
    // Parameterized test query
    await db.raw('SELECT 1 AS status');
    return {
      healthy: true,
      latencyMs: Date.now() - start,
    };
  } catch (err: any) {
    return {
      healthy: false,
      error: err.message,
    };
  }
}

/**
 * Gracefully close database connection pools during server shutdown
 */
export async function closeDb(): Promise<void> {
  if (dbInstance) {
    await dbInstance.destroy();
    dbInstance = null;
  }
}

