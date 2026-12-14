import { createServerFn } from "@tanstack/react-start";
import type { MemoryBlob } from "@/lib/memory-merge";

export const loadMemory = createServerFn({ method: "POST" }).handler(async () => {
  const { readMemory } = await import("@/lib/memory.server");
  const data = await readMemory();
  return JSON.stringify(data ?? null);
});

export const saveMemory = createServerFn({ method: "POST" })
  .validator((input: string) => {
    if (typeof input !== "string" || input.length < 2 || input.length > 20_000_000) throw new Error("Бос жазба");
    return input;
  })
  .handler(async ({ data }) => {
    const { writeMemory } = await import("@/lib/memory.server");
    return writeMemory(JSON.parse(data) as MemoryBlob);
  });
