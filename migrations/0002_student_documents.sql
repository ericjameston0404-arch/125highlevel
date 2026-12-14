create table if not exists student_documents (
  student_id text not null,
  doc_id text not null,
  teacher_id text not null,
  name text not null,
  size integer not null default 0,
  data_url text not null,
  uploaded_at text not null,
  primary key (student_id, doc_id)
);

create index if not exists student_documents_teacher_idx on student_documents (teacher_id);
