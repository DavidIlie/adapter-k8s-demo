import { randomUUID } from "node:crypto";
import { cacheLife, cacheTag } from "next/cache";
import postgres from "postgres";

export type Todo = {
  id: string;
  ownerId: string;
  title: string;
  notes: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
};

let client: ReturnType<typeof postgres> | undefined;
let schemaReady: Promise<void> | undefined;

function sql() {
  if (client) return client;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not configured");
  client = postgres(url, {
    max: 5,
    idle_timeout: 20,
    connect_timeout: 10,
    prepare: false,
  });
  return client;
}

async function ensureSchema() {
  schemaReady ??= (async () => {
    const db = sql();
    await db`
      CREATE TABLE IF NOT EXISTS todos (
        id uuid PRIMARY KEY,
        owner_id text NOT NULL,
        title varchar(160) NOT NULL,
        notes text NOT NULL DEFAULT '',
        completed boolean NOT NULL DEFAULT false,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `;
    await db`
      CREATE INDEX IF NOT EXISTS todos_owner_updated_idx
      ON todos (owner_id, updated_at DESC)
    `;
  })();
  await schemaReady;
}

function mapTodo(row: Record<string, unknown>): Todo {
  return {
    id: row.id as string,
    ownerId: row.owner_id as string,
    title: row.title as string,
    notes: row.notes as string,
    completed: row.completed as boolean,
    createdAt: (row.created_at as Date).toISOString(),
    updatedAt: (row.updated_at as Date).toISOString(),
  };
}

export function todosCacheTag(ownerId: string) {
  return `todos-${ownerId}`;
}

export function todoCacheTag(ownerId: string, id: string) {
  return `todo-${ownerId}-${id}`;
}

export async function listTodos(ownerId: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(todosCacheTag(ownerId));
  await ensureSchema();
  const rows = await sql()`
    SELECT * FROM todos
    WHERE owner_id = ${ownerId}
    ORDER BY completed ASC, updated_at DESC
  `;
  return rows.map(mapTodo);
}

export async function findTodo(ownerId: string, id: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(todosCacheTag(ownerId), todoCacheTag(ownerId, id));
  await ensureSchema();
  const rows = await sql()`SELECT * FROM todos WHERE id = ${id} AND owner_id = ${ownerId}`;
  return rows[0] ? mapTodo(rows[0]) : null;
}

export async function insertTodo(ownerId: string, title: string, notes: string) {
  await ensureSchema();
  const id = randomUUID();
  await sql()`
    INSERT INTO todos (id, owner_id, title, notes)
    VALUES (${id}, ${ownerId}, ${title}, ${notes})
  `;
  return id;
}

export async function setTodoCompleted(ownerId: string, id: string, completed: boolean) {
  await ensureSchema();
  await sql()`
    UPDATE todos SET completed = ${completed}, updated_at = now()
    WHERE id = ${id} AND owner_id = ${ownerId}
  `;
}

export async function updateTodo(ownerId: string, id: string, title: string, notes: string) {
  await ensureSchema();
  await sql()`
    UPDATE todos SET title = ${title}, notes = ${notes}, updated_at = now()
    WHERE id = ${id} AND owner_id = ${ownerId}
  `;
}

export async function removeTodo(ownerId: string, id: string) {
  await ensureSchema();
  await sql()`DELETE FROM todos WHERE id = ${id} AND owner_id = ${ownerId}`;
}

export async function pingDatabase() {
  await ensureSchema();
  await sql()`SELECT 1`;
}
