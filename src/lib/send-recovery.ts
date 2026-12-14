import { createServerFn } from "@tanstack/react-start";

type RecoveryInput = { to: string; name: string; login: string; password: string };

const lastSent = new Map<string, number>();

export const sendRecoveryEmail = createServerFn({ method: "POST" })
  .validator((input: RecoveryInput) => input)
  .handler(async ({ data }) => {
    const to = data.to.trim().toLowerCase();
    const login = data.login.trim().toLowerCase();
    const name = data.name.trim().slice(0, 80);
    const password = data.password;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return { ok: false as const, error: "Эл. пошта дұрыс емес" };
    if (login.length < 3 || /[\r\n]/.test(login + name + password)) return { ok: false as const, error: "Дерек қате" };
    if (password.length < 6 || password.length > 32) return { ok: false as const, error: "Пароль қате" };

    const now = Date.now();
    const prev = lastSent.get(to) ?? 0;
    if (now - prev < 60_000) return { ok: false as const, error: "Минутқа бір хат. Сәл күтіңіз." };

    const subject = "Comfortable Classroom — логин және жаңа пароль";
    const text =
      `Сәлем, ${name}!\n\n` +
      `Логин: ${login}\n` +
      `Жаңа пароль: ${password}\n\n` +
      `Осы дерекпен кіріңіз. Хатты сіз сұрамаған болсаңыз, мұғалімге айтыңыз.\n`;

    const key = process.env.RESEND_API_KEY;
    if (!key) return { ok: false as const, error: "nomail" };

    const from = process.env.RECOVERY_FROM || "Comfortable Classroom <onboarding@resend.dev>";
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject, text }),
    });
    if (!res.ok) return { ok: false as const, error: "Хат кетпеді. Кейінірек қайталаңыз." };
    lastSent.set(to, now);
    return { ok: true as const, error: "" };
  });
