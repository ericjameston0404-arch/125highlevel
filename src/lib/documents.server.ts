import { getSql, type Sql } from "@/lib/db";

const globalDocs = globalThis as typeof globalThis & {
  __ccDocsSchemaReady__?: Promise<void>;
};

async function sqlReady(): Promise<Sql> {
  const sql = await getSql();
  globalDocs.__ccDocsSchemaReady__ ??= (async () => {
    await sql.query(`
      create table if not exists student_documents (
        student_id text not null,
        doc_id text not null,
        teacher_id text not null,
        name text not null,
        size integer not null default 0,
        data_url text not null,
        uploaded_at text not null,
        primary key (student_id, doc_id)
      )
    `);
    await sql.query(
      "create index if not exists student_documents_teacher_idx on student_documents (teacher_id)",
    );
  })().catch((err) => {
    globalDocs.__ccDocsSchemaReady__ = undefined;
    throw err;
  });
  await globalDocs.__ccDocsSchemaReady__;
  return sql;
}

export type DocRow = {
  studentId: string;
  docId: string;
  teacherId: string;
  name: string;
  size: number;
  dataUrl: string;
  uploadedAt: string;
};

type Raw = {
  student_id: string;
  doc_id: string;
  teacher_id: string;
  name: string;
  size: number;
  data_url: string;
  uploaded_at: string;
};

function mapRow(row: Raw): DocRow {
  return {
    studentId: row.student_id,
    docId: row.doc_id,
    teacherId: row.teacher_id,
    name: row.name,
    size: Number(row.size) || 0,
    dataUrl: row.data_url,
    uploadedAt: row.uploaded_at,
  };
}

export async function upsertDocument(row: DocRow) {
  const sql = await sqlReady();
  await sql`
    insert into student_documents (student_id, doc_id, teacher_id, name, size, data_url, uploaded_at)
    values (${row.studentId}, ${row.docId}, ${row.teacherId}, ${row.name}, ${row.size}, ${row.dataUrl}, ${row.uploadedAt})
    on conflict (student_id, doc_id) do update set
      teacher_id = excluded.teacher_id,
      name = excluded.name,
      size = excluded.size,
      data_url = excluded.data_url,
      uploaded_at = excluded.uploaded_at
  `;
  return { ok: true as const };
}

export async function removeDocument(studentId: string, docId: string) {
  const sql = await sqlReady();
  await sql`delete from student_documents where student_id = ${studentId} and doc_id = ${docId}`;
  return { ok: true as const };
}

export async function retargetDocumentTeacher(studentId: string, teacherId: string) {
  const sql = await sqlReady();
  await sql`update student_documents set teacher_id = ${teacherId} where student_id = ${studentId}`;
  return { ok: true as const };
}

export async function documentsForViewer(who: "teacher" | "student", id: string) {
  const sql = await sqlReady();
  const rows = who === "teacher"
    ? await sql<Raw>`select student_id, doc_id, teacher_id, name, size, data_url, uploaded_at from student_documents where teacher_id = ${id}`
    : await sql<Raw>`select student_id, doc_id, teacher_id, name, size, data_url, uploaded_at from student_documents where student_id = ${id}`;
  return rows.map(mapRow);
}
