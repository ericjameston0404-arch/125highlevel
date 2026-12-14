"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  ClipboardCheck,
  FileStack,
  GraduationCap,
  School,
  TriangleAlert,
  UserRound,
  Users,
} from "lucide-react";
import { documentsFor, kindLabel, contestLabel, STEAM_TRACKS, rubricFor, fmt, stepsFor } from "@/lib/model";
import { protocolWord, workToWord } from "@/lib/word";
import { sendRecoveryEmail } from "@/lib/send-recovery";
import { pointsOf, useStore, whenAccountsReady, pullDocuments, insideSession, type Account, type Feedback, type ProjectSnap, type Role } from "@/lib/store";

export type RosterStudent = {
  id: string;
  name: string;
  grade: string;
  contest: "zerde" | "rgjk";
  section: string;
  kind: string;
  title: string;
  steps: number;
  score: number;
  diary: number;
  ai: "" | "no" | "yes";
  docs: number;
  docsTotal: number;
  teacher: string;
  risk: string;
  last: string;
};

export const ROSTER: RosterStudent[] = [
  {
    id: "s1",
    name: "Арай Нұрланқызы",
    grade: "7А",
    contest: "zerde",
    section: "Биология",
    kind: "research",
    title: "Мектеп ауласындағы ауа сапасы",
    steps: 7,
    score: 68,
    diary: 9,
    ai: "yes",
    docs: 5,
    docsTotal: 6,
    teacher: "Сәуле Ахметова",
    risk: "",
    last: "кеше",
  },
  {
    id: "s2",
    name: "Ерлан Қайратұлы",
    grade: "6Б",
    contest: "zerde",
    section: "Экология",
    kind: "engineering",
    title: "Үйдегі суды қарапайым сүзгімен тазарту",
    steps: 3,
    score: 24,
    diary: 2,
    ai: "",
    docs: 1,
    docsTotal: 6,
    teacher: "Сәуле Ахметова",
    risk: "күнделік сирек, декларация бос",
    last: "6 күн бұрын",
  },
  {
    id: "s3",
    name: "Мадина Серікқызы",
    grade: "5В",
    contest: "zerde",
    section: "Математика",
    kind: "research",
    title: "Сыныптағы уақыт жоғалтуы",
    steps: 5,
    score: 51,
    diary: 6,
    ai: "no",
    docs: 4,
    docsTotal: 6,
    teacher: "Сәуле Ахметова",
    risk: "",
    last: "бүгін",
  },
  {
    id: "s4",
    name: "Нұрсұлтан Әлиұлы",
    grade: "10А",
    contest: "rgjk",
    section: "Физика",
    kind: "applied",
    title: "Күн панелінің бұрышын реттейтін тірек",
    steps: 6,
    score: 72,
    diary: 11,
    ai: "yes",
    docs: 4,
    docsTotal: 5,
    teacher: "Ержан Төлеуов",
    risk: "",
    last: "бүгін",
  },
  {
    id: "s5",
    name: "Алина Бекқызы",
    grade: "11Б",
    contest: "rgjk",
    section: "Химия",
    kind: "scientific",
    title: "Жергілікті судың кермектігі",
    steps: 4,
    score: 41,
    diary: 4,
    ai: "yes",
    docs: 2,
    docsTotal: 5,
    teacher: "Ержан Төлеуов",
    risk: "антиплагиат анықтамасы жоқ",
    last: "4 күн бұрын",
  },
  {
    id: "s6",
    name: "Данияр Омарұлы",
    grade: "9А",
    contest: "rgjk",
    section: "Информатика",
    kind: "applied",
    title: "Сынып кестесін оңтайландыратын бағдарлама",
    steps: 2,
    score: 15,
    diary: 1,
    ai: "",
    docs: 0,
    docsTotal: 5,
    teacher: "Ержан Төлеуов",
    risk: "идея ғана, дерек жоқ",
    last: "12 күн бұрын",
  },
];

function exportSaved(student: Account, project: ProjectSnap | undefined, school?: string, teacher?: string, note?: Feedback) {
  if (!project || !insideSession()) return;
  workToWord({
    studentName: student.name,
    school,
    teacher,
    profile: project.profile,
    stepFields: project.stepFields,
    stepDone: project.stepDone,
    diary: project.diary,
    stand: project.stand,
    ai: project.ai,
    sources: project.sources ?? [],
    defenseScript: project.defenseScript ?? { intro: "", method: "", result: "", end: "" },
    uploads: project.uploads,
    teacherNote: note?.note,
    teacherStatus: note?.status,
  });
}

function makePass() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const buf = new Uint32Array(8);
  crypto.getRandomValues(buf);
  return Array.from(buf, (n) => chars[n % chars.length]).join("");
}

function recoveryLetter(name: string, login: string, password: string) {
  const subject = "Comfortable Classroom — логин және жаңа пароль";
  const body =
    `Сәлем, ${name}!\n\n` +
    `Логин: ${login}\n` +
    `Жаңа пароль: ${password}\n\n` +
    `Осы дерекпен кіріңіз. Хатты сіз сұрамаған болсаңыз, мұғалімге айтыңыз.\n`;
  return { subject, body };
}

function mailtoHref(to: string, name: string, login: string, password: string) {
  const letter = recoveryLetter(name, login, password);
  return `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(letter.subject)}&body=${encodeURIComponent(letter.body)}`;
}

function openMailto(href: string) {
  const a = document.createElement("a");
  a.href = href;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

type PendingMail = { id: string; password: string; href: string; committed: boolean };

export function RoleGate({ initial = "login" }: { initial?: "login" | "register" }) {
  const login = useStore((s) => s.login);
  const registerAccount = useStore((s) => s.registerAccount);
  const setAccountPass = useStore((s) => s.setAccountPass);
  const schools = useStore((s) => s.schools);
  const accounts = useStore((s) => s.accounts);
  const [mode, setMode] = useState<"login" | "register" | "forgot">(initial);
  const [role, setRole] = useState<Role>("student");
  const [name, setName] = useState("");
  const [loginName, setLoginName] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [schoolCode, setSchoolCode] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<PendingMail | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const school = schools.find((s) => s.code === schoolCode.trim().toUpperCase());
  const teachers = accounts.filter((a) => a.role === "teacher" && a.schoolId === school?.id);
  const title = mode === "login" ? "Кіру" : mode === "register" ? "Тіркелу" : "Қалпына келтіру";

  function go(next: "login" | "register" | "forgot") {
    setMode(next);
    setError("");
    if (next === "forgot") {
      if (pending?.committed) setPending(null);
      setInfo("");
      return;
    }
    if (!pending?.committed) {
      setPending(null);
      setInfo("");
    }
    requestAnimationFrame(() => {
      const node = formRef.current;
      const scroller = node?.parentElement;
      if (scroller) scroller.scrollTop = 0;
    });
  }

  async function recover() {
    if (busy || (pending && !pending.committed)) return;
    await whenAccountsReady;
    setError("");
    setInfo("");
    const to = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      setError("Эл. поштаны дұрыс жазыңыз");
      return;
    }
    const account = useStore.getState().accounts.find((a) => (a.email || "").toLowerCase() === to);
    if (!account?.email) {
      setInfo("Егер бұл пошта осы құрылғыда тіркелген болса, хат кетеді.");
      return;
    }
    const password = makePass();
    setBusy(true);
    try {
      const result = await sendRecoveryEmail({
        data: { to: account.email, name: account.name, login: account.login, password },
      });
      if (result.ok) {
        setAccountPass(account.id, password);
        setPending(null);
        setPass("");
        setInfo("Хат жіберілді. Кіріс пен «Спам» қалтасын қараңыз. Жаңа парольмен кіріңіз.");
        setMode("login");
        return;
      }
      if (result.error === "nomail") {
        const href = mailtoHref(account.email, account.name, account.login, password);
        setPending({ id: account.id, password, href, committed: false });
        openMailto(href);
        setInfo("Пошта бағдарламасында хат дайын. Оны жіберген соң ғана «Жібердім» басыңыз. Жібермесеңіз пароль өзгермейді.");
        return;
      }
      setError(result.error || "Хат кетпеді");
    } catch {
      setError("Хат кетпеді. Кейінірек қайталаңыз.");
    } finally {
      setBusy(false);
    }
  }

  function confirmSent() {
    if (!pending || pending.committed) return;
    setAccountPass(pending.id, pending.password);
    setPending({ ...pending, committed: true });
    setPass("");
    setInfo("Жаңа пароль күшіне енді. Хаттағы логин мен парольмен кіріңіз. Хат ашылмаса, сілтемені қайта басыңыз.");
    setMode("login");
  }

  async function submit(e?: FormEvent) {
    e?.preventDefault();
    if (mode === "forgot") {
      void recover();
      return;
    }
    await whenAccountsReady;
    const err = mode === "login"
      ? login(loginName, pass)
      : registerAccount({ role, name, login: loginName, email, pass, schoolName, schoolCode, teacherId });
    setError(err);
    setInfo("");
    if (!err && mode === "register") window.location.assign("/");
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-white px-4 py-8">
      <form ref={formRef} onSubmit={submit} className="mx-auto mb-10 w-full max-w-md rounded-2xl border border-line bg-white shadow-[0_12px_40px_rgba(29,78,216,0.12)]">
        <div className="rounded-t-2xl bg-[linear-gradient(135deg,#1d4ed8,#0ea5e9)] px-6 py-6 text-white">
          <p className="text-sm font-semibold text-white/80">Comfortable Classroom</p>
          <h1 className="mt-1 font-[Manrope,sans-serif] text-3xl font-extrabold">{title}</h1>
          <p className="mt-2 text-sm text-white/90">
            {mode === "forgot"
              ? "Поштаңызға логин және жаңа пароль жазылған хат келеді."
              : "Жабық жүйе. Сыртқы адам мектеп дерегін көрмейді және жүктей алмайды. Кіру тек өз логиніңізбен."}
          </p>
        </div>
        <div className="px-6 py-5">
          {mode !== "forgot" && (
            <div className="flex gap-2">
              <a href="/" className={`flex h-11 flex-1 items-center justify-center rounded-full text-sm font-semibold ${mode === "login" ? "bg-primary text-on" : "border border-line bg-white text-ink"}`}>Кіру</a>
              <a href="/register" className={`flex h-11 flex-1 items-center justify-center rounded-full text-sm font-semibold ${mode === "register" ? "bg-primary text-on" : "border border-line bg-white text-ink"}`}>Тіркелу</a>
            </div>
          )}
          {mode === "register" && (
            <div className="mt-4 flex flex-wrap gap-2">
              {([["methodist", "Әдіскер"], ["teacher", "Мұғалім"], ["student", "Оқушы"]] as const).map(([id, label]) => (
                <button key={id} type="button" onClick={() => setRole(id)} className={`h-11 rounded-full px-4 text-sm font-semibold ${role === id ? "bg-primary text-on" : "border border-line bg-white"}`}>{label}</button>
              ))}
            </div>
          )}
          {mode === "register" && <Field label="Аты-жөніңіз" value={name} onChange={setName} autoComplete="name" />}
          {mode === "register" && role === "methodist" && <Field label="Мектеп атауы" value={schoolName} onChange={setSchoolName} />}
          {mode === "register" && role !== "methodist" && (
            <>
              <Field label="Мектеп коды" value={schoolCode} onChange={(v) => setSchoolCode(v.toUpperCase())} placeholder="6 таңба" />
              <p className="mt-1 text-sm text-muted">Кодты мектеп әдіскерінен алыңыз. Код сыртқа жарияланбайды.</p>
              {school && <p className="mt-1 text-sm font-semibold text-primary">{school.name}</p>}
            </>
          )}
          {mode === "register" && role === "student" && (
            <label className="mt-3 block text-sm font-semibold">
              Мұғалім
              <select className="mt-1 h-11 w-full rounded-xl border border-line bg-white px-3 text-sm" value={teacherId} onChange={(e) => setTeacherId(e.target.value)}>
                <option value="">Таңдаңыз</option>
                {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              {school && teachers.length === 0 && <p className="mt-1 font-normal text-danger">Бұл мектепте мұғалім жоқ. Алдымен мұғалім тіркелсін.</p>}
            </label>
          )}
          {mode === "forgot" ? (
            <>
              <Field label="Тіркелген эл. пошта" value={email} onChange={setEmail} type="email" autoComplete="email" placeholder="email@mektep.kz" />
              <p className="mt-2 text-sm text-muted">Хатта логин және жаңа пароль болады. Аккаунт осы браузерде тіркелген болуы керек.</p>
              {pending && !pending.committed && (
                <div className="mt-3 rounded-xl border border-primary/30 bg-soft p-3">
                  <a className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-on" href={pending.href}>Хатты ашу</a>
                  <div className="mt-2 flex gap-2">
                    <button type="button" className="h-11 flex-1 rounded-xl bg-primary text-sm font-semibold text-on" onClick={confirmSent}>Жібердім</button>
                    <button type="button" className="h-11 flex-1 rounded-xl border border-line bg-white text-sm font-semibold" onClick={() => { setPending(null); setInfo(""); }}>Болдырмау</button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <Field
                label={mode === "login" ? "Логин немесе пошта" : "Логин"}
                value={loginName}
                onChange={setLoginName}
                placeholder={mode === "login" ? "логин немесе email" : "кемінде 3 таңба"}
                autoComplete="username"
              />
              {mode === "register" && <Field label="Эл. пошта (міндетті емес)" value={email} onChange={setEmail} type="email" autoComplete="email" placeholder="бос қалдыруға болады" />}
              <Field label="Пароль" value={pass} onChange={setPass} type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} placeholder="кемінде 4 таңба" />
            </>
          )}
          {error && <p className="mt-3 text-sm text-danger">{error}</p>}
          {info && <p className="mt-3 text-sm text-primary">{info}</p>}
          {mode === "forgot" && pending && !pending.committed ? null : (
            <button type="submit" disabled={busy} className="mt-4 h-11 w-full rounded-xl bg-primary px-4 text-sm font-semibold text-on disabled:opacity-60">
              {busy ? "Күтіңіз…" : mode === "login" ? "Кіру" : mode === "register" ? "Тіркелу" : "Хат жіберу"}
            </button>
          )}
          {mode === "login" && pending?.committed && (
            <a href={pending.href} className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-xl border border-primary text-sm font-semibold text-primary">Хатты қайта ашу</a>
          )}
          {mode === "login" && (
            <button
              type="button"
              className="mt-3 h-11 w-full text-sm font-semibold text-primary"
              onClick={() => {
                if (loginName.includes("@")) setEmail(loginName.trim());
                go("forgot");
              }}
            >
              Логин немесе парольді ұмыттым
            </button>
          )}
          {mode === "forgot" && (
            <button type="button" className="mt-3 h-11 w-full text-sm font-semibold text-primary" onClick={() => go("login")}>Кіруге оралу</button>
          )}
        </div>
      </form>
    </div>
  );
}

export function EmailBanner() {
  const session = useStore((s) => s.session);
  const email = useStore((s) => s.accounts.find((a) => a.id === session)?.email ?? "");
  const [open, setOpen] = useState(false);
  if (!session) return null;
  if (email && !open) {
    return (
      <p className="mb-4 text-sm text-muted">
        Пошта: <span className="font-semibold text-ink">{email}</span>{" "}
        <button type="button" className="font-semibold text-primary" onClick={() => setOpen(true)}>өзгерту</button>
      </p>
    );
  }
  return (
    <section className="mb-4 rounded-2xl border border-primary/30 bg-soft p-4">
      <p className="text-sm font-semibold">{email ? "Поштаны өзгерту" : "Поштаны байлаңыз"}</p>
      <p className="mt-1 text-sm text-muted">Логин немесе пароль ұмытылса, хат осы поштаға келеді.</p>
      <EmailBind id={session} email={email} onSaved={() => setOpen(false)} />
    </section>
  );
}

function EmailBind({ id, email, onSaved }: { id: string; email: string; onSaved?: () => void }) {
  const setAccountEmail = useStore((s) => s.setAccountEmail);
  const [value, setValue] = useState(email);
  const [msg, setMsg] = useState("");
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <input
        type="email"
        autoComplete="email"
        className="h-11 min-w-40 flex-1 rounded-xl border border-line bg-white px-3 text-sm"
        value={value}
        placeholder="email@mektep.kz"
        onChange={(e) => setValue(e.target.value)}
      />
      <button
        type="button"
        className="h-11 rounded-xl border border-line bg-white px-3 text-sm font-semibold"
        onClick={() => {
          const err = setAccountEmail(id, value);
          setMsg(err || "Сақталды");
          if (!err) onSaved?.();
        }}
      >
        Поштаны сақтау
      </button>
      {msg && <span className={`text-xs ${msg === "Сақталды" ? "text-primary" : "text-danger"}`}>{msg}</span>}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  autoComplete?: string;
}) {
  return (
    <label className="mt-3 block text-sm font-semibold">
      {label}
      <input
        type={type}
        autoComplete={autoComplete}
        className="mt-1 h-11 w-full rounded-xl border border-line bg-white px-3 text-sm"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

function RoleCard({
  on,
  icon,
  title,
  text,
  onClick,
}: {
  on: boolean;
  icon: ReactNode;
  title: string;
  text: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-2xl border p-4 text-left ${on ? "border-primary bg-soft" : "border-line bg-surface"}`}
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-on">{icon}</span>
      <span className="mt-3 block font-bold">{title}</span>
      <span className="mt-1 block text-sm text-muted">{text}</span>
    </button>
  );
}

export function TeacherHome() {
  const session = useStore((s) => s.session);
  const accounts = useStore((s) => s.accounts);
  const projects = useStore((s) => s.projects);
  const feedback = useStore((s) => s.feedback);
  const jury = useStore((s) => s.jury);
  const role = useStore((s) => s.role);
  const selectStudent = useStore((s) => s.selectStudent);
  const me = accounts.find((a) => a.id === session);
  useEffect(() => {
    if (role === "teacher" && session) void pullDocuments();
  }, [role, session]);
  const students = role === "jury"
    ? accounts.filter((a) => a.role === "student" && (jury?.[a.id] ?? []).includes(session))
    : accounts.filter((a) => a.role === "student" && a.teacherId === session);
  const extra = accounts.filter((a) => a.role === "student" && a.teacherId !== session && role !== "jury" && (jury?.[a.id] ?? []).includes(session));
  function exportJuryFile() {
    if (!insideSession()) return;
    const s = useStore.getState();
    const scores: Record<string, Record<string, number>> = {};
    for (const [studentId, members] of Object.entries(s.jury ?? {})) {
      const sheet = s.juryScores?.[studentId]?.[s.session];
      if ((members ?? []).includes(s.session) && sheet) scores[studentId] = sheet;
    }
    const blob = new Blob([JSON.stringify({ v: 1, teacherId: s.session, teacherName: s.personName, scores }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "komissiya-ball.json";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <section className="rounded-2xl border border-line bg-surface p-5">
      <h2 className="text-lg font-bold">{role === "jury" ? "Комиссияға бекітілгендер" : "Менің оқушыларым"}</h2>
      <p className="mt-1 text-sm text-muted">{me?.name}. {role === "jury" ? "Өз логиніңізбен кірдіңіз. Балл осы браузерде қалады. Үйде қойсаңыз, файлды әдіскерге беріңіз." : "Құжаттар базада. Тек сізді таңдаған оқушының файлы көрінеді."}</p>
      {role === "jury" && <button type="button" className="mt-3 h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-on" onClick={exportJuryFile}>Балды файлға шығару</button>}
      {students.length === 0 && <p className="mt-4 text-sm">Әлі ешкім тіркелмеген. Оқушыға мектеп кодын және өз атыңызды беріңіз.</p>}
      <ul className="mt-4 space-y-2">
        {students.map((s) => {
          const p = projects[s.id];
          const steps = p ? Object.values(p.stepDone).filter(Boolean).length : 0;
          const docs = p ? Object.keys(p.uploads).length : 0;
          return (
            <li key={s.id}>
              <button type="button" onClick={() => selectStudent(s.id)} className="flex w-full items-start justify-between gap-3 rounded-xl border border-line px-3 py-3 text-left">
                <span>
                  <span className="block font-bold">{s.name}</span>
                  <span className="block text-sm text-muted">{p?.profile.section || "Жоба ашылмаған"}</span>
                  <span className="block text-sm">{p?.profile.title || "Тақырып жоқ"}</span>
                </span>
                <span className="shrink-0 text-right text-sm">
                  <span className="block font-bold tabular-nums">{steps}/{p ? stepsFor(p.profile.contest).length : 8}</span>
                  <span className="block text-muted">{docs} файл · {feedback[s.id]?.status === "ok" ? "мақұл" : feedback[s.id]?.status === "revise" ? "қайта" : "пікір жоқ"}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {extra.length > 0 && (
        <>
          <h3 className="mt-6 font-bold">STEAM комиссиясы</h3>
          <ul className="mt-2 space-y-2">
            {extra.map((s) => (
              <li key={s.id}>
                <button type="button" onClick={() => selectStudent(s.id)} className="w-full rounded-xl border border-line px-3 py-3 text-left text-sm">
                  <span className="font-bold">{s.name}</span>
                  <span className="block text-muted">{projects[s.id]?.profile.title || "Тақырып жоқ"}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

export function StudentReview() {
  const id = useStore((s) => s.selectedStudent);
  const setView = useStore((s) => s.setView);
  const feedback = useStore((s) => s.feedback);
  const setFeedback = useStore((s) => s.setFeedback);
  const accounts = useStore((s) => s.accounts);
  const projects = useStore((s) => s.projects);
  const session = useStore((s) => s.session);
  const jury = useStore((s) => s.jury);
  const student = accounts.find((a) => a.id === id && a.role === "student" && (a.teacherId === session || (jury?.[id] ?? []).includes(session)));
  const project = student ? projects[student.id] : undefined;
  const [note, setNote] = useState(feedback[student?.id ?? ""]?.note ?? "");

  if (!student) {
    return (
      <section className="rounded-2xl border border-line bg-surface p-5">
        <p className="text-sm">Оқушы таңдалмаған немесе ол сізге тіркелмеген.</p>
        <button type="button" className="mt-3 h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-on" onClick={() => setView("class")}>Сыныпқа</button>
      </section>
    );
  }

  const current = feedback[id];
  const docs = project ? documentsFor(project.profile) : [];
  const uploaded = docs.filter((d) => project?.uploads[d.id]);
  const steps = project ? Object.values(project.stepDone).filter(Boolean).length : 0;

  return (
    <>
      <section className="mb-4 rounded-2xl border border-line bg-surface p-5">
        <button type="button" className="mb-3 text-sm font-semibold text-primary" onClick={() => setView("class")}>Сыныпқа қайту</button>
        <h2 className="text-xl font-extrabold">{student.name}</h2>
        <p className="text-sm text-muted">{project ? contestLabel(project.profile.contest) : "Жоба жоқ"} · {project?.profile.section || "секция жоқ"}</p>
        <p className="mt-2 font-semibold">{project?.profile.title || "Тақырып жоқ"}</p>
        <button type="button" className="mt-3 h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-on" disabled={!project} onClick={() => exportSaved(student, project, undefined, accounts.find((a) => a.id === student.teacherId)?.name, feedback[student.id])}>Word</button>
        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <Mini k="Қадам" v={`${steps}/${project ? stepsFor(project.profile.contest).length : 8}`} />
          <Mini k="Күнделік" v={String(project?.diary.length ?? 0)} />
          <Mini k="Файл" v={`${uploaded.length}/${docs.length || 0}`} />
          <Mini k="ЖИ" v={project?.ai.used === "yes" ? "бар" : project?.ai.used === "no" ? "жоқ" : "бос"} />
        </div>
      </section>
      <section className="mb-4 rounded-2xl border border-line bg-surface p-5">
        <h3 className="mb-2 font-bold">Жүктелген құжаттар</h3>
        {uploaded.length === 0 && <p className="text-sm text-muted">Файл жоқ.</p>}
        <ul className="space-y-2">
          {uploaded.map((d) => (
            <li key={d.id} className="flex items-center justify-between gap-2 text-sm">
              <span>{d.label}</span>
              <button
                type="button"
                className="font-semibold text-primary"
                onClick={() => {
                  if (!insideSession()) return;
                  const file = project?.uploads[d.id];
                  if (!file) return;
                  const a = document.createElement("a");
                  a.href = file.dataUrl;
                  a.download = file.name;
                  a.click();
                }}
              >
                {project?.uploads[d.id].name}
              </button>
            </li>
          ))}
        </ul>
      </section>
      <section className="rounded-2xl border border-line bg-surface p-5">
        <h3 className="mb-2 font-bold">Кері байланыс</h3>
        <p className="mb-2 text-sm text-muted">Оқушы мұны басты бетінде көреді.</p>
        <div className="mb-3 flex flex-wrap gap-2">
          <StatusButton on={current?.status === "ok"} onClick={() => setFeedback(id, { status: "ok" })} label="Мақұлдау" />
          <StatusButton on={current?.status === "revise"} onClick={() => setFeedback(id, { status: "revise" })} label="Қайта қарау" />
          <StatusButton on={!current || current.status === "open"} onClick={() => setFeedback(id, { status: "open" })} label="Ашық" />
        </div>
        <textarea className="min-h-24 w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm" value={note} placeholder="Не жөндеу керек" onChange={(e) => setNote(e.target.value)} />
        <button type="button" className="mt-3 h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-on" onClick={() => setFeedback(id, { note })}>Пікірді сақтау</button>
      </section>
    </>
  );
}

function StatusButton({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button type="button" onClick={onClick} className={`h-11 rounded-full px-4 text-sm font-semibold ${on ? "bg-primary text-on" : "border border-line bg-bg"}`}>
      {label}
    </button>
  );
}

export function SchoolManage() {
  const session = useStore((s) => s.session);
  const accounts = useStore((s) => s.accounts);
  const schools = useStore((s) => s.schools);
  const projects = useStore((s) => s.projects);
  const renameSchool = useStore((s) => s.renameSchool);
  const regenerateCode = useStore((s) => s.regenerateCode);
  const removeAccount = useStore((s) => s.removeAccount);
  const reassignStudent = useStore((s) => s.reassignStudent);
  const setSteamDates = useStore((s) => s.setSteamDates);
  const setJury = useStore((s) => s.setJury);
  const nominateToRgjk = useStore((s) => s.nominateToRgjk);
  const setStaffRole = useStore((s) => s.setStaffRole);
  const createJury = useStore((s) => s.createJury);
  const importJuryFile = useStore((s) => s.importJuryFile);
  const jury = useStore((s) => s.jury);
  const juryScores = useStore((s) => s.juryScores);
  const teacherScores = useStore((s) => s.teacherScores);
  const me = accounts.find((a) => a.id === session);
  const school = schools.find((s) => s.id === me?.schoolId);
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [juryName, setJuryName] = useState("");
  const [juryLogin, setJuryLogin] = useState("");
  const [juryPass, setJuryPass] = useState("");
  const teachers = accounts.filter((a) => a.role === "teacher" && a.schoolId === school?.id);
  const commission = accounts.filter((a) => a.role === "jury" && a.schoolId === school?.id);
  const staff = accounts.filter((a) => (a.role === "teacher" || a.role === "jury") && a.schoolId === school?.id);
  const students = accounts.filter((a) => a.role === "student" && a.schoolId === school?.id);

  if (!school) {
    return <section className="rounded-2xl border border-line bg-surface p-5"><p className="text-sm">Мектеп жоқ. Алдымен әдіскер мектепті тіркейді.</p></section>;
  }

  return (
    <div>
        <section className="mb-4 rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-lg font-bold">{school.name}</h2>
          <p className="mt-1 text-sm text-muted">Тек осы мектеп. Код {school.code}. Жаңа код ескі кодпен кіруді тоқтатады.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <input className="h-11 min-w-48 flex-1 rounded-xl border border-line bg-bg px-3 text-sm" value={name || school.name} onChange={(e) => setName(e.target.value)} />
            <button type="button" className="h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-on" onClick={() => { renameSchool(school.id, name || school.name); setName(""); }}>Атауын сақтау</button>
            <button type="button" className="h-11 rounded-xl border border-line px-4 text-sm font-semibold" onClick={() => regenerateCode(school.id)}>Жаңа код</button>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <Mini k="Мұғалім" v={String(teachers.length)} />
            <Mini k="Оқушы" v={String(students.length)} />
            <Mini k="Комиссия" v={String(commission.length)} />
          </div>
        </section>
        <section className="mb-4 rounded-2xl border border-line bg-surface p-5">
          <h3 className="font-bold">Кезеңдер</h3>
          <p className="mt-1 text-sm text-muted">Мектепішілік, аудандық, облыстық. Бос қалса, аудан мен облыста белгілі күн тұрады, мектеп күні «қойылмаған» деп шығады.</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {([
              ["stageSchool", "Мектепішілік"],
              ["stageDistrict", "Аудандық"],
              ["stageRegion", "Облыстық"],
            ] as const).map(([key, label]) => (
              <label key={key} className="text-sm font-semibold">
                {label}
                <input
                  type="datetime-local"
                  className="mt-1 h-11 w-full rounded-xl border border-line bg-white px-3 text-sm"
                  value={(school[key] || "").slice(0, 16)}
                  onChange={(e) => setSteamDates(school.id, { [key]: e.target.value })}
                />
              </label>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-on" onClick={() => protocolWord(school.name, protocolBands(students, projects, teacherScores, jury, juryScores))}>Хаттаманы Word-қа</button>
            <label className="flex h-11 cursor-pointer items-center rounded-xl border border-line px-4 text-sm font-semibold">
              Комиссия файлын қосу
              <input type="file" accept="application/json,.json" className="sr-only" onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setNote(importJuryFile(await file.text()) || "Балл қосылды");
                e.target.value = "";
              }} />
            </label>
          </div>
          <p className="mt-2 text-sm text-muted">Сервер жоқ. Комиссия өз логинімен осы браузерге кіреді. Басқа компьютердегі балл тек файлмен келеді.</p>
          {note && <p className="mt-2 text-sm text-primary">{note}</p>}
        </section>
        <section className="mb-4 rounded-2xl border border-line bg-surface p-5">
          <h3 className="mb-3 font-bold">Әдіскер</h3>
          {accounts.filter((a) => a.role === "methodist" && a.schoolId === school.id).length === 0 && <p className="text-sm text-muted">Жоқ.</p>}
          <ul className="space-y-2">
            {accounts.filter((a) => a.role === "methodist" && a.schoolId === school.id).map((m) => (
              <li key={m.id} className="rounded-xl border border-line px-3 py-2 text-sm">
                <span className="font-semibold">{m.name}</span>
                <span className="block text-muted">әдіскер · логин {m.login}</span>
                <EmailBind key={m.id} id={m.id} email={m.email || ""} />
              </li>
            ))}
          </ul>
        </section>
        <section className="mb-4 rounded-2xl border border-line bg-surface p-5">
          <h3 className="mb-3 font-bold">Мұғалімдер және комиссия</h3>
          <p className="mb-3 text-sm text-muted">Комиссия өз логинімен кіреді. Рөлді әдіскер қояды.</p>
          <div className="mb-3 grid gap-2 sm:grid-cols-3">
            <input className="h-11 rounded-xl border border-line px-3 text-sm" placeholder="Комиссия аты" value={juryName} onChange={(e) => setJuryName(e.target.value)} />
            <input className="h-11 rounded-xl border border-line px-3 text-sm" placeholder="Логин" value={juryLogin} onChange={(e) => setJuryLogin(e.target.value)} />
            <input className="h-11 rounded-xl border border-line px-3 text-sm" placeholder="Пароль" value={juryPass} onChange={(e) => setJuryPass(e.target.value)} />
          </div>
          <button type="button" className="mb-4 h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-on" onClick={() => { const err = createJury(juryName, juryLogin, juryPass); setNote(err || "Комиссия логині ашылды"); if (!err) { setJuryName(""); setJuryLogin(""); setJuryPass(""); } }}>Комиссия логинін ашу</button>
          {staff.length === 0 && <p className="text-sm text-muted">Жоқ.</p>}
          <ul className="space-y-2">
            {staff.map((t) => (
              <li key={t.id} className="rounded-xl border border-line px-3 py-2 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span>
                    <span className="font-semibold">{t.name}</span>
                    <span className="block text-muted">{t.role === "jury" ? "комиссия" : "мұғалім"} · логин {t.login} · {students.filter((s) => s.teacherId === t.id).length} оқушы</span>
                  </span>
                  <button type="button" className="text-danger" onClick={() => removeAccount(t.id)}>Шығару</button>
                </div>
                <button type="button" className="mt-2 h-11 rounded-full border border-line px-4 text-sm font-semibold" onClick={() => setNote(setStaffRole(t.id, t.role === "jury" ? "teacher" : "jury") || (t.role === "jury" ? "Мұғалім болды" : "Комиссия болды"))}>{t.role === "jury" ? "Мұғалім ету" : "Комиссия ету"}</button>
                <EmailBind key={t.id} id={t.id} email={t.email || ""} />
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-2xl border border-line bg-surface p-5">
          <h3 className="mb-3 font-bold">Оқушылар</h3>
          {students.length === 0 && <p className="text-sm text-muted">Жоқ.</p>}
          <ul className="space-y-2">
            {students.map((s) => {
              const p = projects[s.id];
              const steps = p ? Object.values(p.stepDone).filter(Boolean).length : 0;
              return (
                <li key={s.id} className="rounded-xl border border-line px-3 py-3 text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <span>
                      <span className="block font-bold">{s.name}</span>
                      <span className="text-muted">логин {s.login} · {p?.profile.title || "Тақырып жоқ"} · {steps}/{p ? stepsFor(p.profile.contest).length : 8} · {p ? Object.keys(p.uploads).length : 0} файл{p?.quiz ? ` · тест ${p.quiz.right}/${p.quiz.total}` : ""}</span>
                    </span>
                    <button type="button" className="text-danger" onClick={() => removeAccount(s.id)}>Шығару</button>
                  </div>
                  <EmailBind key={s.id} id={s.id} email={s.email || ""} />
                  <select className="mt-2 h-11 w-full rounded-xl border border-line bg-bg px-3 text-sm" value={s.teacherId} onChange={(e) => reassignStudent(s.id, e.target.value)}>
                    <option value="">Мұғалімсіз</option>
                    {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                  {p && (
                    <div className="mt-3">
                      <p className="font-semibold">Комиссия, ең көбі 5. Орташа балл тек солардың балы.</p>
                      {p.profile.contest === "steam" && (
                        <p className="text-muted">{(p.profile.steamTracks ?? []).map((id) => STEAM_TRACKS.find((t) => t.id === id)?.label || id).join(" · ") || "бағыт жоқ"}</p>
                      )}
                      <div className="mt-2 flex flex-wrap gap-2">
                        {staff.map((t) => {
                          const on = (jury?.[s.id] ?? []).includes(t.id);
                          return (
                            <button
                              key={t.id}
                              type="button"
                              className={`h-11 rounded-full px-3 text-sm font-semibold ${on ? "bg-primary text-on" : "border border-line bg-white"}`}
                              onClick={() => {
                                const cur = jury?.[s.id] ?? [];
                                const next = on ? cur.filter((id) => id !== t.id) : cur.length >= 5 ? cur : [...cur, t.id];
                                setJury(s.id, next);
                              }}
                            >
                              {t.name}
                            </button>
                          );
                        })}
                      </div>
                      {p.profile.contest === "steam" && p.profile.age === "9-11" && (
                        <button
                          type="button"
                          className="mt-2 h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-on"
                          onClick={() => setNote(nominateToRgjk(s.id) || `${s.name} РҒЖК-ге ұсынылды`)}
                        >
                          РҒЖК-ге ұсыну
                        </button>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
    </div>
  );
}

export function SchoolHome() {
  const session = useStore((s) => s.session);
  const accounts = useStore((s) => s.accounts);
  const schools = useStore((s) => s.schools);
  const projects = useStore((s) => s.projects);
  const me = accounts.find((a) => a.id === session);
  const mine = schools.find((s) => s.id === me?.schoolId);
  const teachers = accounts.filter((a) => a.role === "teacher" && a.schoolId === mine?.id);
  const students = accounts.filter((a) => a.role === "student" && a.schoolId === mine?.id);
  const loose = students.filter((s) => !teachers.some((t) => t.id === s.teacherId));

  if (!mine) {
    return <section className="rounded-2xl border border-line bg-surface p-5"><p className="text-sm">Мектеп табылмады.</p></section>;
  }

  return (
    <>
      <section className="mb-4 rounded-2xl border border-line bg-surface p-5">
        <h2 className="text-lg font-bold">{mine.name}</h2>
        <p className="mt-1 text-sm text-muted">Тек осы мектептің мұғалімдері және оларға байланған оқушылар. Басқа мектеп көрінбейді.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Mini k="Код" v={mine.code} />
          <Mini k="Мұғалім" v={String(teachers.length)} />
          <Mini k="Оқушы" v={String(students.length)} />
        </div>
      </section>
      {teachers.map((teacher) => {
        const own = students.filter((s) => s.teacherId === teacher.id);
        return (
          <section key={teacher.id} className="mb-4 rounded-2xl border border-line bg-surface p-5">
            <h3 className="text-lg font-bold">{teacher.name}</h3>
            <p className="text-sm text-muted">{own.length} оқушы осы мұғалімге тіркелген</p>
            <ul className="mt-3 space-y-2">
              {own.length === 0 && <li className="text-sm text-muted">Оқушы жоқ.</li>}
              {own.map((s) => {
                const p = projects[s.id];
                const steps = p ? Object.values(p.stepDone).filter(Boolean).length : 0;
                return (
                  <li key={s.id} className="rounded-xl border border-line bg-white px-3 py-3 text-sm">
                    <p className="font-bold">{s.name}</p>
                    <p className="text-muted">{p?.profile.section || "секция жоқ"} · {p ? contestLabel(p.profile.contest) : "Зерде"}{(p?.profile.steamTracks ?? []).length ? ` · ${(p?.profile.steamTracks ?? []).join(", ")}` : ""}</p>
                    <p>{p?.profile.title || "Тақырып жоқ"} · {steps}/{p ? stepsFor(p.profile.contest).length : 8} қадам · {p ? Object.keys(p.uploads).length : 0} файл · күнделік {p?.diary.length ?? 0}</p>
                    {p && <button type="button" className="mt-2 h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-on" onClick={() => exportSaved(s, p, mine.name, teacher.name)}>Word</button>}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      {loose.length > 0 && (
        <section className="mb-4 rounded-2xl border border-line bg-surface p-5">
          <h3 className="text-lg font-bold">Мұғалімсіз</h3>
          <p className="text-sm text-muted">Басқару бетінде мұғалімге байлаңыз. Олар әзірге ешбір мұғалімге көрінбейді.</p>
          <ul className="mt-3 space-y-2">
            {loose.map((s) => (
              <li key={s.id} className="rounded-xl border border-line px-3 py-3 text-sm">
                <p className="font-bold">{s.name}</p>
                <p>{projects[s.id]?.profile.title || "Тақырып жоқ"}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

export function Risks() {
  const session = useStore((s) => s.session);
  const accounts = useStore((s) => s.accounts);
  const schools = useStore((s) => s.schools);
  const projects = useStore((s) => s.projects);
  const role = useStore((s) => s.role);
  const jury = useStore((s) => s.jury);
  const me = accounts.find((a) => a.id === session);
  const students = accounts.filter((a) => {
    if (a.role !== "student") return false;
    if (role === "teacher") return a.teacherId === session;
    if (role === "jury") return (jury?.[a.id] ?? []).includes(session);
    if (role === "methodist") return a.schoolId === me?.schoolId;
    return false;
  });
  const list = students.filter((s) => {
    const p = projects[s.id];
    const steps = p ? Object.values(p.stepDone).filter(Boolean).length : 0;
    const docs = p ? Object.keys(p.uploads).length : 0;
    const steam = p?.profile.contest === "steam";
    return steps < (steam ? 4 : 5) || (!steam && !p?.ai.used) || docs < (steam ? 1 : 3);
  });

  return (
    <section className="rounded-2xl border border-line bg-surface p-5">
      <h2 className="mb-1 text-lg font-bold">Тәуекел</h2>
      <p className="mb-3 text-sm text-muted">Қадам аз, декларация бос немесе файл аз.</p>
      {list.length === 0 && <p className="text-sm">Тәуекел жоқ немесе оқушы тіркелмеген.</p>}
      <ul className="space-y-2">
        {list.map((s) => {
          const p = projects[s.id];
          const steps = p ? Object.values(p.stepDone).filter(Boolean).length : 0;
          const school = schools.find((x) => x.id === s.schoolId);
          return (
            <li key={s.id} className="rounded-xl border border-line px-3 py-3">
              <p className="font-bold">{s.name}</p>
              <p className="text-sm text-muted">{school?.name}</p>
              <p className="text-sm">Қадам {steps}/{p ? stepsFor(p.profile.contest).length : 8} · файл {p ? Object.keys(p.uploads).length : 0} · ЖИ {p?.ai.used || "бос"}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Report() {
  const session = useStore((s) => s.session);
  const accounts = useStore((s) => s.accounts);
  const schools = useStore((s) => s.schools);
  const projects = useStore((s) => s.projects);
  const me = accounts.find((a) => a.id === session);
  const school = schools.find((s) => s.id === me?.schoolId);
  const teachers = accounts.filter((a) => a.role === "teacher" && a.schoolId === school?.id);
  const students = accounts.filter((a) => a.role === "student" && a.schoolId === school?.id);
  const ready = students.filter((s) => Object.values(projects[s.id]?.stepDone ?? {}).filter(Boolean).length >= 7).length;

  if (!school) return <section className="rounded-2xl border border-line bg-surface p-5"><p className="text-sm">Мектеп табылмады.</p></section>;

  return (
    <section className="rounded-2xl border border-line bg-surface p-5">
      <h2 className="text-lg font-bold">{school.name}</h2>
      <p className="mt-1 text-sm text-muted">Код {school.code}. Мұғалім {teachers.length}, оқушы {students.length}. Дайынға жақын: {ready}.</p>
      <ul className="mt-4 space-y-2 text-sm">
        {teachers.map((teacher) => {
          const own = students.filter((s) => s.teacherId === teacher.id);
          return (
            <li key={teacher.id} className="rounded-xl border border-line px-3 py-3">
              <p className="font-bold">{teacher.name}</p>
              {own.length === 0 && <p className="text-muted">Оқушы жоқ.</p>}
              {own.map((s) => {
                const project = projects[s.id];
                const steps = Object.values(project?.stepDone ?? {}).filter(Boolean).length;
                return <p key={s.id}>{s.name} · {project?.profile.title || "тақырып жоқ"} · {steps}/{project ? stepsFor(project.profile.contest).length : 8}</p>;
              })}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const ROLE_NAME: Record<Role, string> = {
  admin: "Администратор",
  methodist: "Әдіскер",
  teacher: "Мұғалім",
  jury: "Комиссия",
  student: "Оқушы",
};

function protocolBands(
  students: Account[],
  projects: Record<string, ProjectSnap>,
  teacherScores: Record<string, Record<string, number>>,
  jury: Record<string, string[]>,
  juryScores: Record<string, Record<string, Record<string, number>>>,
) {
  const ranked = (list: Account[]) => list.map((s) => {
    const p = projects[s.id];
    const rows = p ? rubricFor(p.profile) : [];
    const ids = jury?.[s.id] ?? [];
    const sheets = ids.length ? ids.map((id) => juryScores?.[s.id]?.[id] ?? {}) : [teacherScores[s.id] ?? {}];
    const scores: Record<string, number> = {};
    rows.forEach((row) => {
      const vals = sheets.map((sheet) => sheet[row.id]).filter((v) => v !== undefined);
      if (vals.length) scores[row.id] = vals.reduce((a, b) => a + b, 0) / vals.length;
    });
    const total = rows.reduce((a, row) => a + pointsOf(row.max, scores[row.id] ?? 0), 0);
    const max = rows.reduce((a, row) => a + row.max, 0);
    const graded = rows.some((row) => scores[row.id] !== undefined);
    return { s, p, total, max, graded };
  }).filter((x) => x.p).sort((a, b) => b.total - a.total);
  const toRows = (list: ReturnType<typeof ranked>) => list.map((x, i) => ({
    place: i + 1,
    name: x.s.name,
    contest: contestLabel(x.p!.profile.contest),
    title: x.p!.profile.title || "Тақырып жоқ",
    score: x.graded ? `${fmt(x.total)} / ${x.max}` : "баға жоқ",
  }));
  return [
    { title: "5–8 және кіші сынып", rows: toRows(ranked(students.filter((s) => projects[s.id]?.profile.age !== "9-11"))) },
    { title: "9–11 сынып", rows: toRows(ranked(students.filter((s) => projects[s.id]?.profile.age === "9-11"))) },
  ];
}

export function AdminDirectory() {
  const accounts = useStore((s) => s.accounts);
  const schools = useStore((s) => s.schools);
  const [copied, setCopied] = useState("");

  async function copy(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
    } catch {
      setCopied("");
    }
  }

  return (
    <section className="rounded-2xl border border-line bg-surface p-5">
      <h2 className="text-lg font-bold">Барлық логин және пароль</h2>
      <p className="mt-1 text-sm text-muted">
        Бұрын тіркелген аккаунтта пароль «сақталмаған» деп тұрады — ол кезде пароль ашық сақталмаған. Бүгіннен бастап жаңа тіркелгендер және паролі ауысқандар осында көрінеді.
      </p>
      <ul className="mt-4 space-y-2">
        {accounts.map((a) => {
          const school = schools.find((s) => s.id === a.schoolId);
          const pass = a.plain || "сақталмаған";
          return (
            <li key={a.id} className="rounded-xl border border-line bg-white px-3 py-3 text-sm">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-bold">{a.name}</p>
                  <p className="text-muted">{ROLE_NAME[a.role]} · {school?.name || "мектеп жоқ"} · {a.email || "пошта жоқ"}</p>
                </div>
                {a.plain && (
                  <button type="button" className="h-9 rounded-lg border border-line px-3 text-xs font-semibold text-primary" onClick={() => copy(a.id, `${a.login} ${a.plain}`)}>
                    {copied === a.id ? "Көшірілді" : "Көшіру"}
                  </button>
                )}
              </div>
              <p className="mt-2">Логин: <span className="font-extrabold text-primary">{a.login}</span></p>
              <p>Пароль: <span className="font-extrabold text-primary">{pass}</span></p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function AdminWork() {
  const accounts = useStore((s) => s.accounts);
  const schools = useStore((s) => s.schools);
  const projects = useStore((s) => s.projects);
  const feedback = useStore((s) => s.feedback);
  const teacherScores = useStore((s) => s.teacherScores);
  const students = accounts.filter((a) => a.role === "student");

  return (
    <>
      <section className="mb-4 rounded-2xl border border-line bg-surface p-5">
        <h2 className="text-lg font-bold">Барлық істелген жұмыс</h2>
        <p className="mt-1 text-sm text-muted">{schools.length} мектеп · {accounts.filter((a) => a.role === "teacher").length} мұғалім · {students.length} оқушы. Картаны ашып, қадам, күнделік, файл және бағаны көріңіз.</p>
      </section>
      {students.length === 0 && <p className="rounded-2xl border border-line bg-surface p-5 text-sm">Оқушы әлі тіркелмеген.</p>}
      {students.map((s) => {
        const p = projects[s.id];
        const school = schools.find((x) => x.id === s.schoolId);
        const teacher = accounts.find((a) => a.id === s.teacherId);
        const steps = p ? Object.values(p.stepDone).filter(Boolean).length : 0;
        const note = feedback[s.id];
        const scores = teacherScores[s.id] ?? {};
        const graded = Object.keys(scores).length;
        return (
          <details key={s.id} className="mb-3 rounded-2xl border border-line bg-surface p-5">
            <summary className="cursor-pointer font-bold">
              {s.name} · {school?.name || "мектеп жоқ"} · {p?.profile.title || "тақырып жоқ"} · {steps}/{p ? stepsFor(p.profile.contest).length : 10}
            </summary>
            <p className="mt-2 text-sm text-muted">
              {teacher?.name || "мұғалім жоқ"} · {p ? contestLabel(p.profile.contest) : "Зерде"} · {p?.profile.section || "секция жоқ"} · логин {s.login} · пароль {s.plain || "сақталмаған"}
            </p>
            {p && <button type="button" className="mt-3 h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-on" onClick={() => exportSaved(s, p, school?.name, teacher?.name, note)}>Word</button>}
            <ul className="mt-3 space-y-2 text-sm">
              {stepsFor(p?.profile.contest ?? "zerde").map((step) => {
                const fields = p?.stepFields[step.id] ?? {};
                const filled = step.fields.map((f) => fields[f.key]).filter(Boolean);
                return (
                  <li key={step.id} className="rounded-xl border border-line bg-white px-3 py-2">
                    <p className="font-semibold">{p?.stepDone[step.id] ? "Дайын" : "Ашық"} · {step.n}. {step.title}</p>
                    {filled.length > 0 && <p className="mt-1 text-muted">{filled.join(" · ")}</p>}
                  </li>
                );
              })}
            </ul>
            <h3 className="mt-4 font-bold">Күнделік</h3>
            {(p?.diary.length ?? 0) === 0 && <p className="text-sm text-muted">Жазба жоқ.</p>}
            <ul className="space-y-1 text-sm">
              {p?.diary.map((d) => (
                <li key={d.id}>{d.date} · {d.action || "—"} {d.data ? `· ${d.data}` : ""}</li>
              ))}
            </ul>
            <h3 className="mt-4 font-bold">Файлдар</h3>
            <p className="text-sm text-muted">Құжаттар тек оқушы таңдаған мұғалімге көрінеді.</p>
            <h3 className="mt-4 font-bold">Стенд және ЖИ</h3>
            <p className="text-sm">{p?.stand.title || "Стенд атауы жоқ"} · {p?.stand.results || "нәтиже жоқ"}</p>
            <p className="text-sm">ЖИ: {p?.ai.used === "yes" ? `қолданған · ${p.ai.tools}` : p?.ai.used === "no" ? "қолданбаған" : "декларация бос"}</p>
            <h3 className="mt-4 font-bold">Мұғалім</h3>
            <p className="text-sm">{graded > 0 ? `${graded} критерий бағаланған` : "Баға жоқ."} {note?.note ? `· ${note.note}` : ""}</p>
          </details>
        );
      })}
    </>
  );
}

function Mini({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-xl bg-bg px-3 py-2">
      <div className="text-xs font-semibold text-muted">{k}</div>
      <div className="text-lg font-extrabold tabular-nums">{v}</div>
    </div>
  );
}

function avg(nums: number[]) {
  if (!nums.length) return "0";
  return String(Math.round(nums.reduce((a, n) => a + n, 0) / nums.length));
}

export const ROLE_NAV = {
  student: [
    { id: "home" as const, label: "Басты", icon: UserRound },
    { id: "project" as const, label: "Жоба", icon: UserRound },
    { id: "steps" as const, label: "Алгоритм", icon: UserRound },
    { id: "idea" as const, label: "Идея", icon: UserRound },
    { id: "score" as const, label: "Бағалау", icon: ClipboardCheck },
    { id: "diary" as const, label: "Күнделік", icon: UserRound },
    { id: "stand" as const, label: "Стенд", icon: UserRound },
    { id: "defense" as const, label: "Қорғау", icon: UserRound },
    { id: "docs" as const, label: "Құжаттар", icon: FileStack },
  ],
  teacher: [
    { id: "class" as const, label: "Сынып", icon: Users },
    { id: "review" as const, label: "Пікір", icon: ClipboardCheck },
    { id: "risks" as const, label: "Тәуекел", icon: TriangleAlert },
  ],
  methodist: [
    { id: "school" as const, label: "Мектеп", icon: School },
    { id: "manage" as const, label: "Басқару", icon: Users },
    { id: "risks" as const, label: "Тәуекел", icon: TriangleAlert },
    { id: "report" as const, label: "Есеп", icon: ClipboardCheck },
  ],
};
