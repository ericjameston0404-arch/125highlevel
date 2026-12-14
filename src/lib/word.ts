import { contestLabel, directionsFor, documentsFor, kindLabel, stepsFor, type Profile } from "@/lib/model";
import type { AiDecl, DefenseScript, DiaryEntry, ProjectSnap, SourceItem, Stand } from "@/lib/store";
import { insideSession } from "@/lib/store";

function esc(value: string) {
  return value
    .replace(/&/g, "\u0026amp;")
    .replace(/</g, "\u0026lt;")
    .replace(/>/g, "\u0026gt;")
    .replace(/"/g, "\u0026quot;");
}

function line(label: string, value: string) {
  const text = value.trim();
  if (!text) return "";
  return `<p><b>${esc(label)}:</b> ${esc(text).replace(/\n/g, "<br>")}</p>`;
}

export type WordWork = {
  studentName: string;
  school?: string;
  teacher?: string;
  profile: Profile;
  stepFields: Record<string, Record<string, string>>;
  stepDone: Record<string, boolean>;
  diary: DiaryEntry[];
  stand: Stand;
  ai: AiDecl;
  sources: SourceItem[];
  defenseScript: DefenseScript;
  uploads: ProjectSnap["uploads"];
  literature?: string;
  consumer?: string;
  analogs?: string;
  requirements?: string;
  contribution1?: string;
  contribution2?: string;
  teacherNote?: string;
  teacherStatus?: string;
};

export function downloadWord(filename: string, body: string) {
  if (!insideSession()) return;
  const html = `<!DOCTYPE html><html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${esc(filename)}</title><!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View></w:WordDocument></xml><![endif]--><style>body{font-family:"Times New Roman",serif;font-size:12pt;color:#000}h1{font-size:18pt;color:#1d4ed8}h2{font-size:14pt;color:#1d4ed8;margin-top:16pt}table{border-collapse:collapse;width:100%}td,th{border:1px solid #000;padding:4pt;vertical-align:top}th{background:#e8f0fe}</style></head><body>${body}</body></html>`;
  const blob = new Blob(["\ufeff", html], { type: "application/msword" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename.toLowerCase().endsWith(".doc") ? filename : `${filename}.doc`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(a.href);
}

export function protocolWord(schoolName: string, bands: { title: string; rows: { place: number; name: string; contest: string; title: string; score: string }[] }[]) {
  const body = bands
    .map(
      (band) =>
        `<h2>${esc(band.title)}</h2><table><tr><th>Орын</th><th>Оқушы</th><th>Байқау</th><th>Тақырып</th><th>Балл</th></tr>${
          band.rows
            .map((row) => `<tr><td>${row.place}</td><td>${esc(row.name)}</td><td>${esc(row.contest)}</td><td>${esc(row.title)}</td><td>${esc(row.score)}</td></tr>`)
            .join("") || `<tr><td colspan="5">Жоба жоқ</td></tr>`
        }</table>`,
    )
    .join("");
  downloadWord(`Хаттама — ${schoolName}`, `<h1>${esc(schoolName)}</h1><p>Мектепішілік хаттама. 5–8 және 9–11 бөлек. РҒЖК-ге тек 9–11 STEAM жеңімпазы өтеді, ол да қақпадан өткен соң.</p>${body}`);
}

export function theorySourcesWord(work: Pick<WordWork, "studentName" | "profile" | "stepFields" | "sources">) {
  const theory = (work.stepFields.format?.theory || work.stepFields.write?.theory || "").trim();
  const list = work.sources.length
    ? `<ol>${work.sources.map((s) => `<li>${esc(s.title)}</li>`).join("")}</ol>`
    : "<p>Дереккөз енгізілмеген.</p>";
  const body = `
    <h1>${esc(work.profile.title || "Жоба")}</h1>
    <p>${esc(work.studentName)}</p>
    <h2>Зерттеу бөлімі</h2>
    <p>${esc(theory || "Зерттеу бөлімі әлі жазылмаған.").replace(/\n/g, "<br>")}</p>
    <h2>Дереккөздер</h2>
    ${list}
  `;
  downloadWord("teoria-derekkoz.doc", body);
}

export function workToWord(work: WordWork) {
  const p = work.profile;
  const docs = documentsFor(p);
  const steps = stepsFor(p.contest)
    .map((step) => {
      const fields = work.stepFields[step.id] ?? {};
      const rows = step.fields.map((f) => line(f.label, fields[f.key] ?? "")).join("");
      return `<h2>${step.n}. ${esc(step.title)} · ${work.stepDone[step.id] ? "дайын" : "ашық"}</h2>${rows || "<p>—</p>"}`;
    })
    .join("");
  const diary = work.diary.length
    ? `<table><tr><th>Күн</th><th>Іс</th><th>Дерек</th><th>Өзгеріс</th><th>Сәтсіз</th><th>Рефлексия</th><th>Автор</th></tr>${work.diary
        .map(
          (d) =>
            `<tr><td>${esc(d.date)}</td><td>${esc(d.action)}</td><td>${esc(d.data)}</td><td>${esc(d.change || "")}</td><td>${esc(d.failed)}</td><td>${esc(d.reflection)}</td><td>${esc(d.author || "")}</td></tr>`,
        )
        .join("")}</table>`
    : "<p>Жазба жоқ.</p>";
  const sources = work.sources.length
    ? `<ul>${work.sources.map((s) => `<li>${esc(s.title)} · ${s.kind === "scientific" ? "ғылыми" : "көпшілік"}</li>`).join("")}</ul>`
    : "<p>Дереккөз жоқ.</p>";
  const files = docs
    .map((d) => {
      const file = work.uploads[d.id];
      return `<li>${esc(d.label)}: ${file ? esc(file.name) : "жүктелмеген"}</li>`;
    })
    .join("");
  const lit = work.literature === "scientific" ? "ғылыми" : work.literature === "popular" ? "көпшілік" : work.literature === "none" ? "жоқ" : "";
  const body = `
    <h1>${esc(p.title || "Жоба")}</h1>
    ${line("Оқушы", work.studentName)}
    ${line("Мектеп", work.school || "")}
    ${line("Мұғалім", work.teacher || "")}
    ${line("Байқау", contestLabel(p.contest))}
    ${line("Сынып", p.age)}
    ${line("Түрі", kindLabel(p.kind))}
    ${line("Бағыт", directionsFor(p.contest).find((d) => d.id === p.direction)?.label || "")}
    ${line("Секция", p.section)}
    ${line("Команда", p.team ? "иә" : "жоқ")}
    ${line("1-автор", p.author1)}
    ${line("2-автор", p.author2)}
    ${line("3-автор", p.author3 || "")}
    ${line("STEAM бағыттары", (p.steamTracks ?? []).join(", "))}
    ${line("Өнердің рөлі", p.steamArt || "")}
    ${line("Аудитория", p.steamAudience || "")}
    ${line("Бағдар", p.steamOrient || "")}
    ${line("Зерттеу", p.steamResearch || "")}
    ${line("Сынақ", p.steamTest || "")}
    ${line("Рөлдер", p.steamRoles || "")}
    ${line("Әдебиет", lit)}
    ${line("Тұтынушы", work.consumer || "")}
    ${line("Аналог", work.analogs || "")}
    ${line("Талап", work.requirements || "")}
    ${line("1-автор үлесі", work.contribution1 || "")}
    ${line("2-автор үлесі", work.contribution2 || "")}
    ${steps}
    <h2>Зерттеу күнделігі</h2>
    ${diary}
    <h2>Зерттеу бөлімі</h2>
    <p>${esc((work.stepFields.format?.theory || work.stepFields.write?.theory || "").trim() || "Жазылмаған.").replace(/\n/g, "<br>")}</p>
    <h2>Дереккөздер</h2>
    ${sources}
    <h2>ЖИ декларациясы</h2>
    ${work.ai.used === "no" ? "<p>Жасанды интеллект пайдаланылмады.</p>" : work.ai.used === "yes" ? [line("Құрал", work.ai.tools), line("Нұсқа", work.ai.version), line("Кезең", work.ai.stage), line("Мақсат", work.ai.purpose), line("Сұраныс", work.ai.queries), line("Қайда", work.ai.where), line("Тексеру", work.ai.verify), line("Өз үлесі", work.ai.share)].join("") : "<p>Декларация толтырылмаған.</p>"}
    <h2>Стенд</h2>
    ${line("Атауы", work.stand.title)}
    ${line("Мәселе", work.stand.problem)}
    ${line("Мақсат", work.stand.goal)}
    ${line("Әдіс", work.stand.methods)}
    ${line("Нәтиже", work.stand.results)}
    ${line("Қорытынды", work.stand.conclusion)}
    ${line("Дереккөз", work.stand.sources)}
    ${line("Суреттер", (work.stand.figures ?? []).map((f) => f.caption).filter(Boolean).join("; "))}
    ${line("Қорғау · кіріспе", work.defenseScript?.intro || "")}
    ${line("Қорғау · әдіс", work.defenseScript?.method || "")}
    ${line("Қорғау · нәтиже", work.defenseScript?.result || "")}
    ${line("Қорғау · қорытынды", work.defenseScript?.end || "")}
    <h2>Құжаттар</h2>
    <ul>${files}</ul>
    ${line("Мұғалім пікірі", [work.teacherStatus === "ok" ? "Мақұлданды" : work.teacherStatus === "revise" ? "Қайта қарау" : "", work.teacherNote || ""].filter(Boolean).join(". "))}
  `;
  const safe = (p.title || work.studentName || "zhoba").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 40) || "zhoba";
  downloadWord(`${safe}.doc`, body);
}

export function formatPaper(input: {
  studentName: string;
  school?: string;
  teacher?: string;
  title: string;
  section: string;
  annotation: string;
  problem: string;
  goal: string;
  tasks: string;
  methods: string;
  theory: string;
  result: string;
  conclusion: string;
  appendix: string;
  sources: { title: string }[];
  captions: string[];
  photos: { dataUrl: string }[];
}) {
  if (!insideSession()) return;
  const para = (value: string) => {
    const text = value.trim();
    if (!text) return `<p class="body">—</p>`;
    return text
      .split(/\n+/)
      .map((row) => `<p class="body">${esc(row)}</p>`)
      .join("");
  };
  const part = (title: string, body: string) => `<h1 class="part">${title}</h1>${body}`;
  const sources = [...input.sources].sort((a, b) => a.title.localeCompare(b.title, "kk"));
  const list = sources.length
    ? `<ol class="src">${sources.map((s) => `<li>${esc(s.title)}</li>`).join("")}</ol>`
    : `<p class="body">Дереккөз енгізілмеген.</p>`;
  const figures = input.photos
    .map((photo, i) => {
      const caption = input.captions[i]?.trim() || "атауы жазылмаған";
      return `<p class="fig"><img src="${photo.dataUrl}" alt="" width="420"></p><p class="caption">Сурет ${i + 1} — ${esc(caption)}</p>`;
    })
    .join("");
  const toc = ["Аннотация", "Кіріспе", "1. Зерттеу бөлімі", "2. Нәтижелер", "Қорытынды", "Әдебиеттер тізімі", "Қосымша А"]
    .map((name) => `<p class="toc">${esc(name)}</p>`)
    .join("");
  const inner = `
    <p class="center">Ғылыми жоба</p>
    <p class="center">${esc(input.section || "")}</p>
    <p class="gap"></p>
    <p class="center">${esc(input.title || "Тақырып жазылмаған")}</p>
    <p class="gap"></p>
    <p class="center">${esc(input.studentName)}</p>
    <p class="center">${esc(input.school || "")}</p>
    <p class="center">${esc(input.teacher || "")}</p>
    ${part("Мазмұны", toc)}
    ${part("Аннотация", para(input.annotation))}
    ${part("Кіріспе", para(`Өзектілік. ${input.problem}\nМақсат. ${input.goal}\nМіндеттер. ${input.tasks}\nӘдіс. ${input.methods}`))}
    ${part("1. Зерттеу бөлімі", para(input.theory))}
    ${part("2. Нәтижелер", `${para(input.result)}${figures}`)}
    ${part("Қорытынды", para(input.conclusion))}
    ${part("Әдебиеттер тізімі", `${list}<p class="foot">Тізім әліпби бойынша қойылды. Мәтіндегі [нөмір] осы ретке сай болуы керек.</p>`)}
    ${part("Қосымша А", para(input.appendix))}
  `;
  const html = `<!DOCTYPE html><html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${esc(input.title || "zhoba")}</title><!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View></w:WordDocument></xml><![endif]--><style>@page Section1{size:595.3pt 841.9pt;margin:56.7pt 28.35pt 56.7pt 70.9pt}div.Section1{page:Section1}body{font-family:"Times New Roman",serif;font-size:14pt;color:#000}p{margin:0;line-height:100%}p.body{text-align:justify;text-indent:1.25cm}p.center{text-align:center;text-indent:0;font-weight:bold}p.gap{text-indent:0;margin-top:28pt}p.toc{text-indent:0;text-align:left}h1.part{font-size:14pt;font-weight:bold;text-align:center;text-indent:0;page-break-before:always;margin:0 0 12pt}ol.src{font-size:14pt;line-height:100%}p.caption{font-size:12pt;text-align:center;text-indent:0;margin-top:4pt}p.fig{text-align:center;text-indent:0;margin-top:8pt}p.foot{font-size:10pt;text-indent:0;margin-top:8pt}</style></head><body><div class="Section1">${inner}</div></body></html>`;
  const blob = new Blob(["\ufeff", html], { type: "application/msword" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "rasimdeu.doc";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(a.href);
}
