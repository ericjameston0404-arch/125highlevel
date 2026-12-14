create table if not exists classroom_memory (
  id text primary key,
  blob text not null,
  saved_at bigint not null default 0
);
