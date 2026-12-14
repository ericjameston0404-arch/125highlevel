import { getSql } from "@/lib/db";
import { mergeMemory, type MemoryBlob } from "@/lib/memory-merge";

async function sqlReady() {
  const sql = await getSql();
  await sql.query(
    "create table if not exists classroom_memory (id text primary key, blob text not null, saved_at bigint not null default 0)",
  );
  return sql;
}

function sharedOnly(blob: MemoryBlob): MemoryBlob {
  const projects: Record<string, unknown> = {};
  for (const [id, project] of Object.entries((blob.projects ?? {}) as Record<string, Record<string, unknown>>)) {
    projects[id] = { ...project, uploads: {} };
  }
  return {
    v: 1,
    savedAt: Date.now(),
    accounts: blob.accounts,
    schools: blob.schools,
    projects,
    feedback: blob.feedback,
    teacherScores: blob.teacherScores,
    jury: blob.jury,
    juryScores: blob.juryScores,
  };
}

export async function readMemory(): Promise<MemoryBlob | null> {
  const sql = await sqlReady();
  const rows = await sql<{ blob: string }>`select blob from classroom_memory where id = ${"main"}`;
  if (!rows[0]?.blob) return null;
  try {
    return JSON.parse(rows[0].blob) as MemoryBlob;
  } catch {
    return null;
  }
}

export async function writeMemory(incoming: MemoryBlob) {
  const sql = await sqlReady();
  const prev = await readMemory();
  const next = mergeMemory(prev, sharedOnly(incoming));
  if (!next) return { ok: false as const };
  const text = JSON.stringify(sharedOnly(next));
  const savedAt = Date.now();
  await sql`
    insert into classroom_memory (id, blob, saved_at)
    values (${"main"}, ${text}, ${savedAt})
    on conflict (id) do update set blob = excluded.blob, saved_at = excluded.saved_at
  `;
  return { ok: true as const, accounts: Array.isArray(next.accounts) ? next.accounts.length : 0 };
}
