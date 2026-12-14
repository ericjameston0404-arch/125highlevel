import { createServerFn } from "@tanstack/react-start";

const last = new Map<string, number>();

export const askCoach = createServerFn({ method: "POST" })
  .validator((input: { step?: string; text?: string; contest?: string; misses?: string }) => ({
    step: String(input?.step ?? "").slice(0, 40),
    text: String(input?.text ?? "").slice(0, 3500),
    contest: String(input?.contest ?? "").slice(0, 24),
    misses: String(input?.misses ?? "").slice(0, 800),
  }))
  .handler(async ({ data }) => {
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) return { ok: false as const, error: "ЖИ қазір қолжетімсіз" };
    const key = data.step + data.text.slice(0, 80);
    const now = Date.now();
    if (now - (last.get(key) ?? 0) < 20_000) return { ok: false as const, error: "Осы мәтінге ұсыныс жаңа ғана берілді" };
    last.set(key, now);
    const res = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: "grok-4.5",
        max_tokens: 320,
        messages: [
          {
            role: "system",
            content:
              "Сен мектеп ғылыми жобасының кеңесшісісің. Қазақша, 3 қысқа ұсыныс. Дайын тарау жазба, дерек ойлап таппа, жалған дереккөз айтпа. Қызыл критерийді қалай жасыл етуге болатынын айт.",
          },
          {
            role: "user",
            content: `Байқау: ${data.contest}. Қадам: ${data.step}. Жетпейді: ${data.misses || "жоқ"}.\nМәтін:\n${data.text || "бос"}`,
          },
        ],
      }),
    });
    if (!res.ok) return { ok: false as const, error: "ЖИ жауап бермеді" };
    const body = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    return { ok: true as const, text: body.choices?.[0]?.message?.content?.trim() || "Ұсыныс бос келді" };
  });

export const askFormat = createServerFn({ method: "POST" })
  .validator((input: { text?: string; misses?: string }) => ({
    text: String(input?.text ?? "").slice(0, 3500),
    misses: String(input?.misses ?? "").slice(0, 900),
  }))
  .handler(async ({ data }) => {
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) return { ok: false as const, error: "ЖИ қазір қолжетімсіз" };
    const key = "format:" + data.misses.slice(0, 80);
    const now = Date.now();
    if (now - (last.get(key) ?? 0) < 20_000) return { ok: false as const, error: "Осы мәтінге ұсыныс жаңа ғана берілді" };
    last.set(key, now);
    const res = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: "grok-4.5",
        max_tokens: 420,
        messages: [
          {
            role: "system",
            content:
              "Сен мектеп ғылыми жобасының рәсімдеу көмекшісісің. Қазақша, қысқа. Тек рәсімдеу: Times New Roman 14, бір интервал, абзац 1,25 см, жиек сол 2,5 / оң 1 / жоғары 2 / төмен 2 см, бөлім жаңа беттен, тармақша сол бетте, мазмұн, [1] сілтеме, әдебиет әліпбимен және жылымен, Қосымша А, сурет астында «Сурет 1 — атауы» 12 кегль. Дайын тарау жазба. Бет санын ойдан шығарма. Жалған дереккөз айтпа. Қызыл тармақты қалай түзетуді айт.",
          },
          { role: "user", content: `Жетпейді: ${data.misses || "жоқ"}.\nМәтін:\n${data.text || "бос"}` },
        ],
      }),
    });
    if (!res.ok) return { ok: false as const, error: "ЖИ жауап бермеді" };
    const body = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    return { ok: true as const, text: body.choices?.[0]?.message?.content?.trim() || "Ұсыныс бос келді" };
  });
