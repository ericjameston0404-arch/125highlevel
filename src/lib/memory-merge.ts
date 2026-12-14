export type MemoryAccount = {
  id?: string;
  login?: string;
  stamp?: number;
};

export type MemorySchool = { id?: string };

export type MemoryBlob = {
  v?: number;
  savedAt?: number;
  accounts?: MemoryAccount[];
  schools?: MemorySchool[];
  projects?: Record<string, unknown>;
  feedback?: Record<string, unknown>;
  teacherScores?: Record<string, unknown>;
  jury?: Record<string, unknown>;
  juryScores?: Record<string, unknown>;
  [key: string]: unknown;
};

function list<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

export function unionAccounts<T extends MemoryAccount>(...groups: (T[] | undefined)[]) {
  const map = new Map<string, T>();
  for (const group of groups) {
    for (const account of group ?? []) {
      const login = account?.login?.trim().toLowerCase();
      if (!login) continue;
      const prev = map.get(login);
      if (!prev || (account.stamp ?? 0) >= (prev.stamp ?? 0)) map.set(login, account);
    }
  }
  return [...map.values()];
}

export function unionById<T extends { id?: string }>(...groups: (T[] | undefined)[]) {
  const map = new Map<string, T>();
  for (const group of groups) {
    for (const item of group ?? []) {
      if (!item?.id) continue;
      map.set(item.id, item);
    }
  }
  return [...map.values()];
}

export function mergeMemory(prev: MemoryBlob | null, incoming: MemoryBlob | null): MemoryBlob | null {
  if (!incoming) return prev;
  if (!prev) return { ...incoming, v: 1, savedAt: Date.now() };
  const projects = { ...(prev.projects ?? {}), ...(incoming.projects ?? {}) };
  const feedback = { ...(prev.feedback ?? {}), ...(incoming.feedback ?? {}) };
  const teacherScores = { ...(prev.teacherScores ?? {}), ...(incoming.teacherScores ?? {}) };
  const jury = { ...(prev.jury ?? {}), ...(incoming.jury ?? {}) };
  const juryScores = { ...(prev.juryScores ?? {}), ...(incoming.juryScores ?? {}) };
  return {
    ...prev,
    ...incoming,
    v: 1,
    savedAt: Date.now(),
    accounts: unionAccounts(list(prev.accounts), list(incoming.accounts)),
    schools: unionById(list(prev.schools), list(incoming.schools)),
    projects,
    feedback,
    teacherScores,
    jury,
    juryScores,
  };
}
