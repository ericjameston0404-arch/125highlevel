import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/health")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const { dbSource, getSql } = await import("@/lib/db");
          const sql = await getSql();
          await sql`select 1 as ok`;
          const tables = await sql<{ tablename: string }>`
            select tablename
            from pg_tables
            where schemaname = 'public'
              and tablename in ('classroom_memory', 'student_documents')
            order by tablename
          `;
          return Response.json(
            {
              ok: true,
              db: dbSource,
              persistent: dbSource === "neon",
              tables: tables.map((row) => row.tablename),
              features: {
                aiCoach: Boolean(process.env.XAI_API_KEY?.trim()),
                recoveryEmail: Boolean(process.env.RESEND_API_KEY?.trim()),
              },
            },
            { headers: { "cache-control": "no-store" } },
          );
        } catch (err) {
          return Response.json(
            {
              ok: false,
              error: err instanceof Error ? err.message : "Database check failed",
            },
            { status: 500, headers: { "cache-control": "no-store" } },
          );
        }
      },
    },
  },
});
