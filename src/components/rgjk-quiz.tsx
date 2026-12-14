import { useEffect, useRef, useState } from "react";
import { QUIZ_RULE, bankFor, type RgjkQuestion } from "@/lib/rgjk-test";
import { useStore } from "@/lib/store";

const LEVEL = ["", "Білу", "Қолдану", "Талдау"];

export function RgjkQuiz() {
  const profile = useStore((s) => s.profile);
  const saved = useStore((s) => s.quiz);
  const setQuiz = useStore((s) => s.setQuiz);
  const saveProject = useStore((s) => s.saveProject);
  const bank = bankFor(profile.section);
  const [live, setLive] = useState(false);
  const [index, setIndex] = useState(0);
  const [picks, setPicks] = useState<number[]>([]);
  const [left, setLeft] = useState(bank.items.length * 120);
  const [done, setDone] = useState<RgjkQuestion[] | null>(null);
  const picksRef = useRef<number[]>([]);
  picksRef.current = picks;

  useEffect(() => {
    if (!live || done) return;
    const id = window.setInterval(() => {
      setLeft((n) => {
        if (n <= 1) {
          window.clearInterval(id);
          const answers = picksRef.current;
          const right = bank.items.filter((q, i) => answers[i] === q.answer).length;
          setDone(bank.items);
          setLive(false);
          setQuiz({ subject: bank.title, right, total: bank.items.length, passed: right / bank.items.length >= 0.5, at: new Date().toISOString() });
          saveProject();
          return 0;
        }
        return n - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [live, done, bank, setQuiz, saveProject]);

  function finish(answers: number[]) {
    const right = bank.items.filter((q, i) => answers[i] === q.answer).length;
    const passed = right / bank.items.length >= 0.5;
    setDone(bank.items);
    setLive(false);
    setQuiz({ subject: bank.title, right, total: bank.items.length, passed, at: new Date().toISOString() });
    saveProject();
  }

  if (profile.contest !== "rgjk") {
    return (
      <section className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="text-xl font-bold">2-кезең · тестілеу</h2>
        <p className="mt-2 text-sm text-muted">Бұл тур тек РҒЖК жобасында. Жоба бетінде РҒЖК таңдаңыз.</p>
      </section>
    );
  }

  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");

  if (!live && !done) {
    return (
      <section className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="text-xl font-bold">РҒЖК · 2-кезең · тестілеу</h2>
        <p className="mt-2 text-sm text-muted">{QUIZ_RULE}</p>
        <p className="mt-3 text-sm font-semibold">Секцияға сай пән: {bank.title}</p>
        <p className="text-sm text-muted">{bank.items.length} сұрақ · {bank.items.length * 2} минут · шек 50%</p>
        {saved && (
          <p className="mt-3 text-sm">
            Соңғы жаттығу: {saved.subject} · {saved.right}/{saved.total} · {saved.passed ? "шектен өтті" : "шектен өтпеді"}
          </p>
        )}
        <button
          type="button"
          className="mt-4 h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-on"
          onClick={() => {
            setPicks([]);
            setIndex(0);
            setLeft(bank.items.length * 120);
            setDone(null);
            setLive(true);
          }}
        >
          Бастау
        </button>
      </section>
    );
  }

  if (done) {
    const right = done.filter((q, i) => picks[i] === q.answer).length;
    const passed = right / done.length >= 0.5;
    return (
      <section className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="text-xl font-bold">{passed ? "Шектен өттіңіз" : "Шектен өтпедіңіз"}</h2>
        <p className="mt-2 text-4xl font-extrabold tabular-nums text-primary">
          {right}/{done.length}
        </p>
        <p className="text-sm text-muted">Нақты турда бұл үлес 120 балдың {Math.round((right / done.length) * 120)} балына сәйкес келер еді. Шек — 60 балл.</p>
        <ul className="mt-4 space-y-3">
          {done.map((q, i) => {
            const ok = picks[i] === q.answer;
            return (
              <li key={q.id} className={`rounded-xl px-3 py-2 text-sm ${ok ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-800"}`}>
                <p className="font-semibold">{i + 1}. {q.text}</p>
                <p>{ok ? "Дұрыс" : `Дұрысы: ${q.options[q.answer]}`}</p>
              </li>
            );
          })}
        </ul>
        <button type="button" className="mt-4 h-11 rounded-xl border border-line px-4 text-sm font-semibold" onClick={() => setDone(null)}>
          Қайта
        </button>
      </section>
    );
  }

  const q = bank.items[index];
  return (
    <section className="rounded-2xl border border-line bg-surface p-5">
      <div className="mb-3 flex items-center justify-between text-sm">
        <span className="font-semibold">{bank.title} · {LEVEL[q.level]}</span>
        <span className="tabular-nums font-bold text-primary">{mm}:{ss}</span>
      </div>
      <p className="mb-1 text-xs text-muted">{index + 1} / {bank.items.length}</p>
      <h2 className="mb-4 text-lg font-bold">{q.text}</h2>
      <div className="flex flex-col gap-2">
        {q.options.map((opt, i) => (
          <button
            key={opt}
            type="button"
            className="rounded-xl border border-line bg-white px-4 py-3 text-left text-sm font-semibold"
            onClick={() => {
              const next = [...picks];
              next[index] = i;
              setPicks(next);
              if (index + 1 >= bank.items.length) finish(next);
              else setIndex(index + 1);
            }}
          >
            {opt}
          </button>
        ))}
      </div>
    </section>
  );
}
