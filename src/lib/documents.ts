import { createServerFn } from "@tanstack/react-start";

export type SavedDoc = {
  studentId: string;
  docId: string;
  teacherId: string;
  name: string;
  size: number;
  dataUrl: string;
  uploadedAt: string;
};

function asDoc(input: unknown): SavedDoc {
  const row = input as Partial<SavedDoc>;
  const studentId = String(row.studentId ?? "").slice(0, 80);
  const docId = String(row.docId ?? "").slice(0, 80);
  const teacherId = String(row.teacherId ?? "").slice(0, 80);
  const name = String(row.name ?? "құжат").slice(0, 180);
  const dataUrl = String(row.dataUrl ?? "");
  const uploadedAt = String(row.uploadedAt ?? "").slice(0, 40);
  if (!studentId || !docId || !teacherId) throw new Error("Құжат иесі жоқ");
  if (!dataUrl.startsWith("data:") || dataUrl.length > 8_000_000) throw new Error("Файл тым үлкен");
  return { studentId, docId, teacherId, name, size: Number(row.size) || 0, dataUrl, uploadedAt };
}

export const saveDocument = createServerFn({ method: "POST" })
  .validator(asDoc)
  .handler(async ({ data }) => {
    const { upsertDocument } = await import("@/lib/documents.server");
    return upsertDocument(data);
  });

export const deleteDocument = createServerFn({ method: "POST" })
  .validator((input: { studentId?: string; docId?: string }) => ({
    studentId: String(input?.studentId ?? "").slice(0, 80),
    docId: String(input?.docId ?? "").slice(0, 80),
  }))
  .handler(async ({ data }) => {
    const { removeDocument } = await import("@/lib/documents.server");
    if (!data.studentId || !data.docId) return { ok: false as const };
    return removeDocument(data.studentId, data.docId);
  });

export const moveStudentDocuments = createServerFn({ method: "POST" })
  .validator((input: { studentId?: string; teacherId?: string }) => ({
    studentId: String(input?.studentId ?? "").slice(0, 80),
    teacherId: String(input?.teacherId ?? "").slice(0, 80),
  }))
  .handler(async ({ data }) => {
    const { retargetDocumentTeacher } = await import("@/lib/documents.server");
    if (!data.studentId || !data.teacherId) return { ok: false as const };
    return retargetDocumentTeacher(data.studentId, data.teacherId);
  });

export const loadDocuments = createServerFn({ method: "POST" })
  .validator((input: { who?: string; id?: string }) => {
    const who: "teacher" | "student" = input?.who === "teacher" ? "teacher" : "student";
    return { who, id: String(input?.id ?? "").slice(0, 80) };
  })
  .handler(async ({ data }) => {
    const { documentsForViewer } = await import("@/lib/documents.server");
    if (!data.id) return [] as SavedDoc[];
    return documentsForViewer(data.who, data.id);
  });
