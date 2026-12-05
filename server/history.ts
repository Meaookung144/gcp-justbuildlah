import { randomUUID } from "node:crypto";
import { Pool } from "pg";
import type { Request } from "express";
import { sanitizeForCloud } from "./privacy.js";

const connectionString = process.env.DATABASE_URL?.trim();
const pool = connectionString ? new Pool({ connectionString, max: 5, connectionTimeoutMillis: 5000 }) : null;
let schemaReady: Promise<void> | undefined;

export const historyEnabled = Boolean(pool);

export function historyOwner(req: Request): string | null {
  const owner = req.header("x-chat-owner") ?? "";
  return /^[a-f0-9-]{36}$/i.test(owner) ? owner : null;
}

async function db(): Promise<Pool> {
  if (!pool) throw new Error("History database is not configured");
  schemaReady ??= pool.query(`
    CREATE TABLE IF NOT EXISTS chat_history (
      id uuid PRIMARY KEY,
      owner_id uuid NOT NULL,
      query_text text NOT NULL,
      scenario_id text,
      snapshot jsonb NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `).then(async () => {
    await pool.query("CREATE INDEX IF NOT EXISTS chat_history_owner_updated_idx ON chat_history (owner_id, updated_at DESC)");
  }).catch((error) => {
    schemaReady = undefined;
    throw error;
  });
  await schemaReady;
  return pool;
}

export async function listHistory(owner: string) {
  const result = await (await db()).query(
    "SELECT id, query_text AS query, scenario_id AS \"scenarioId\", created_at AS \"createdAt\", updated_at AS \"updatedAt\" FROM chat_history WHERE owner_id = $1 ORDER BY updated_at DESC LIMIT 50",
    [owner],
  );
  return result.rows;
}

export async function getHistory(owner: string, id: string) {
  const result = await (await db()).query(
    "SELECT id, query_text AS query, scenario_id AS \"scenarioId\", snapshot, created_at AS \"createdAt\", updated_at AS \"updatedAt\" FROM chat_history WHERE owner_id = $1 AND id = $2",
    [owner, id],
  );
  return result.rows[0] ?? null;
}

export async function saveHistory(owner: string, input: { id?: string; query: string; scenarioId?: string; snapshot: unknown }) {
  const id = input.id ?? randomUUID();
  const query = sanitizeForCloud({ query: input.query }).sanitizedQuery;
  await (await db()).query(
    `INSERT INTO chat_history (id, owner_id, query_text, scenario_id, snapshot)
     VALUES ($1, $2, $3, $4, $5::jsonb)
     ON CONFLICT (id) DO UPDATE SET snapshot = EXCLUDED.snapshot, updated_at = now()
     WHERE chat_history.owner_id = EXCLUDED.owner_id
       AND (chat_history.snapshot->'trace'->>'status' IS DISTINCT FROM 'done'
            OR EXCLUDED.snapshot->'trace'->>'status' = 'done')`,
    [id, owner, query, input.scenarioId ?? null, JSON.stringify(input.snapshot)],
  );
  return id;
}
