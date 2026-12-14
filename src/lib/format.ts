export const PAPER_STANDARD = [
  "А4, бір жағы. Times New Roman, 14 кегль, қара түс.",
  "Жоларалық интервал бір. Абзац 1,25 см, ені бойынша.",
  "Жиек: сол 2,5 см, оң 1 см, жоғары 2 см, төмен 2 см.",
  "Бөлім атауы қалың, ортада. Кіріспе, әр тарау, қорытынды, әдебиет, қосымша жаңа беттен.",
  "Тармақша (1.1, 1.2) жаңа беттен басталмайды.",
  "Мазмұнда бөлімдердің реті: кіріспе, тараулар, қорытынды, әдебиеттер, қосымша.",
  "Мәтіндегі сілтеме тік жақшада: [1]. Нөмір тізімдегі ретке сай.",
  "Әдебиеттер нөмірленеді және әліпби бойынша. Әр жолда автор, атау, жыл.",
  "Қосымша әдебиеттен кейін, өз бетінде: «Қосымша А».",
  "Сурет нөмірленеді. Астында 12 кегльмен: «Сурет 1 — атауы». Мәтінде «(сурет 1)».",
] as const;

export type FormatBag = {
  title: string;
  problem: string;
  goal: string;
  tasks: string;
  theory: string;
  result: string;
  conclusion: string;
  annotation: string;
  appendix: string;
  sources: { title: string }[];
  captions: string[];
  photos: number;
};

export function formatCheck(bag: FormatBag) {
  const year = (value: string) => /(19|20)\d{2}/.test(value);
  const cite = /\[\d+\]/.test(`${bag.theory}\n${bag.result}\n${bag.annotation}`);
  const captionLines = bag.captions.map((c) => c.trim()).filter(Boolean);
  const sorted = [...bag.sources].map((s) => s.title).sort((a, b) => a.localeCompare(b, "kk"));
  const alpha = bag.sources.every((s, i) => s.title === sorted[i]);
  return [
    { text: "Тақырып жазылған", ok: bag.title.trim().length >= 3 },
    { text: "Аннотация бар", ok: bag.annotation.trim().length >= 40 },
    { text: "Кіріспе: мәселе, мақсат, міндет", ok: bag.problem.trim().length >= 8 && bag.goal.trim().length >= 4 && bag.tasks.trim().length >= 8 },
    { text: "Зерттеу бөлімі бар", ok: bag.theory.trim().length >= 40 },
    { text: "Нәтиже жазылған", ok: bag.result.trim().length >= 8 },
    { text: "Қорытынды жазылған", ok: bag.conclusion.trim().length >= 8 },
    { text: "Мәтінде [1] түріндегі сілтеме бар", ok: cite },
    { text: "Дереккөзде автор, атау және жыл бар", ok: bag.sources.length > 0 && bag.sources.every((s) => year(s.title) && s.title.includes(",")) },
    { text: "Тізім әліпби бойынша", ok: bag.sources.length > 0 && alpha },
    { text: "Қосымша жазылған немесе «жоқ» деп белгіленген", ok: bag.appendix.trim().length >= 2 },
    { text: "Әр суреттің астында атауы бар", ok: bag.photos === 0 || captionLines.length >= bag.photos },
  ];
}

export type FileRow = { text: string; ok: boolean; hint: string };

function plainXml(xml: string) {
  return xml
    .replace(/<w:tab\/>/g, " ")
    .replace(/<w:br[^/]*\/>/g, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/\u0026amp;/g, "&")
    .replace(/\u0026lt;/g, "<")
    .replace(/\u0026gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function near(value: number, target: number) {
  return Math.abs(value - target) <= 80;
}

async function inflate(bytes: Uint8Array) {
  const copy = new Uint8Array(bytes);
  const stream = new DecompressionStream("deflate-raw");
  const buf = await new Response(new Blob([copy]).stream().pipeThrough(stream)).arrayBuffer();
  return new Uint8Array(buf);
}

async function unzipXml(data: Uint8Array) {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  let eocd = -1;
  const min = Math.max(0, data.length - 22 - 65536);
  for (let i = data.length - 22; i >= min; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error("zip");
  const count = view.getUint16(eocd + 10, true);
  let p = view.getUint32(eocd + 16, true);
  const out: Record<string, string> = {};
  for (let n = 0; n < count && p + 46 < data.length; n++) {
    if (view.getUint32(p, true) !== 0x02014b50) break;
    const method = view.getUint16(p + 10, true);
    const compSize = view.getUint32(p + 20, true);
    const nameLen = view.getUint16(p + 28, true);
    const extraLen = view.getUint16(p + 30, true);
    const commentLen = view.getUint16(p + 32, true);
    const localOff = view.getUint32(p + 42, true);
    const name = new TextDecoder().decode(data.slice(p + 46, p + 46 + nameLen));
    p += 46 + nameLen + extraLen + commentLen;
    if (!/^word\/.+\.xml$/.test(name)) continue;
    const localNameLen = view.getUint16(localOff + 26, true);
    const localExtraLen = view.getUint16(localOff + 28, true);
    const start = localOff + 30 + localNameLen + localExtraLen;
    const slice = data.slice(start, start + compSize);
    const bytes = method === 0 ? slice : method === 8 ? await inflate(slice) : null;
    if (bytes) out[name] = new TextDecoder().decode(bytes);
  }
  return out;
}

export async function inspectWord(file: File): Promise<{ rows: FileRow[]; excerpt: string }> {
  if (file.size > 8_000_000) {
    return { rows: [{ text: "Файл 8 МБ-тан кіші болсын", ok: false, hint: "Суретті кішірейтіп, қайта сақтаңыз." }], excerpt: "" };
  }
  const data = new Uint8Array(await file.arrayBuffer());
  if (data[0] === 0xd0 && data[1] === 0xcf) {
    return {
      rows: [{ text: "Ескі .doc ашылмайды", ok: false, hint: "Word-та «Сақтау» арқылы .docx қылып салыңыз." }],
      excerpt: "",
    };
  }
  let xml = "";
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".docx") || (data[0] === 0x50 && data[1] === 0x4b)) {
    const files = await unzipXml(data);
    xml = `${files["word/document.xml"] || ""}\n${files["word/styles.xml"] || ""}`;
    if (!files["word/document.xml"]) {
      return { rows: [{ text: "Бұл Word файлы емес", ok: false, hint: ".docx жүктеңіз." }], excerpt: "" };
    }
  } else {
    xml = new TextDecoder().decode(data);
  }
  const text = plainXml(xml);
  const has = (part: string) => text.toLowerCase().includes(part.toLowerCase());
  const pg = xml.match(/<w:pgMar\b[^>]*>/);
  const attr = (key: string) => Number(pg?.[0].match(new RegExp(`w:${key}="(\\d+)"`))?.[1] ?? NaN);
  const htmlMargin = /margin:\s*56\.7pt\s+28\.35pt\s*56\.7pt\s+70\.9pt/.test(xml);
  const marginsOk = htmlMargin || (near(attr("left"), 1417) && near(attr("right"), 567) && near(attr("top"), 1134) && near(attr("bottom"), 1134));
  const fontOk = /times new roman/i.test(xml);
  const size14 = /w:sz[^>]*w:val="28"/.test(xml) || /font-size:\s*14pt/.test(xml);
  const single = !/w:line="(?:3[6-9]\d|[4-9]\d{2,})"/ .test(xml);
  const indentOk = /w:firstLine="(?:6[5-9]\d|7[0-6]\d)"/.test(xml) || /text-indent:\s*1\.25cm/.test(xml);
  const breaks = (xml.match(/w:type="page"|page-break-before:\s*always/g) || []).length;
  const figure = /сурет\s*\d+\s*[—–-]/i.test(text);
  const rows: FileRow[] = [
    { text: "Қаріп Times New Roman", ok: fontOk, hint: "Мәтінді түгел таңдап, қаріпті Times New Roman қойыңыз." },
    { text: "Негізгі кегль 14", ok: size14, hint: "Негізгі мәтін 14. Сурет жазуы ғана 12." },
    { text: "Жиек: сол 2,5, оң 1, жоғары 2, төмен 2 см", ok: marginsOk, hint: "Бет параметрлерінде жиекті дәл осындай қылыңыз." },
    { text: "Интервал бір", ok: single, hint: "Жоларалық интервалды 1,0 қылыңыз, 1,5 емес." },
    { text: "Абзац 1,25 см", ok: indentOk, hint: "Бірінші жол шегінісін 1,25 см қойыңыз." },
    { text: "Мазмұны бар", ok: has("Мазмұны") || has("Содержание"), hint: "Титулдан кейін «Мазмұны» бөлімін жазыңыз." },
    { text: "Кіріспе бар", ok: has("Кіріспе") || has("Введение"), hint: "«Кіріспе» жаңа беттен басталсын." },
    { text: "Зерттеу бөлімі бар", ok: has("Зерттеу бөлімі") || has("Теориялық бөлім"), hint: "«1. Зерттеу бөлімі» деген тарау қосыңыз." },
    { text: "Қорытынды бар", ok: has("Қорытынды") || has("Заключение"), hint: "«Қорытынды» бөлек бетте болсын." },
    { text: "Әдебиеттер тізімі бар", ok: has("Әдебиет") || has("Литератур") || has("Дереккөз"), hint: "Тізім нөмірлі, әліпбимен: Автор, атау, жыл." },
    { text: "Қосымша бөлімі бар", ok: has("Қосымша") || has("Приложен"), hint: "Әдебиеттен кейін «Қосымша А» өз бетінде." },
    { text: "Бөлімдер жаңа беттен", ok: breaks >= 4, hint: "Кіріспе, тарау, қорытынды, әдебиет, қосымша алдында бет үзілімі болсын." },
    { text: "Мәтінде [1] сілтемесі бар", ok: /\[\d+\]/.test(text), hint: "Дәйексөзден кейін тізім нөмірін тік жақшада жазыңыз: [1]." },
    { text: "Дереккөзде жыл бар", ok: /(19|20)\d{2}/.test(text), hint: "Әр дереккөзге шыққан жылын жазыңыз." },
    { text: "Суреттің астында атауы бар", ok: !/сурет/i.test(text) || figure, hint: "Суреттің астына 12 кегльмен: Сурет 1 — атауы." },
  ];
  return { rows, excerpt: text.slice(0, 2500) };
}

