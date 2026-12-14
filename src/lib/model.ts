export type Contest = "zerde" | "schoolZerde" | "rgjk" | "steam";
export type Age = "2-4" | "5-8" | "9-11";
export type Kind =
  | "research"
  | "engineering"
  | "digital"
  | "social"
  | "creative"
  | "scientific"
  | "applied"
  | "theoretical";

export type Profile = {
  contest: Contest;
  age: Age;
  kind: Kind;
  section: string;
  direction: string;
  title: string;
  team: boolean;
  author1: string;
  author2: string;
  author3: string;
  steamTracks: SteamTrack[];
  steamArt: string;
  steamAudience: string;
  steamOrient: string;
  steamResearch: string;
  steamTest: string;
  steamImprove: string;
  steamRoles: string;
};

export type SteamTrack = "science" | "technology" | "engineering" | "art" | "math";

export const STEAM_TRACKS: { id: SteamTrack; label: string }[] = [
  { id: "science", label: "Science · ғылым" },
  { id: "technology", label: "Technology · технология" },
  { id: "engineering", label: "Engineering · инженерия" },
  { id: "art", label: "Arts · дизайн" },
  { id: "math", label: "Mathematics · математика" },
];

export const STEAM_STAGE_DATES = {
  select: "2026-11-03T18:00:00+05:00",
  defense: "2026-11-04T15:00:00+05:00",
  nominate: "2026-11-05T12:00:00+05:00",
};

export const ZERDE_DIRECTIONS = [
  {
    id: "jmb",
    label: "Жаратылыстану-математикалық бағыт",
    sections: [
      "Математика және қолданбалы математика",
      "Физика, ғарыш және Жер туралы ғылымдар",
      "Туризм, спорт және өмір қауіпсіздігі",
      "Химия және биология",
      "Информатика, жасанды интеллект, робототехника және STEM-инженерия",
      "Экология, адам денсаулығы және психология",
    ],
  },
  {
    id: "kgb",
    label: "Қоғамдық-гуманитарлық бағыт",
    sections: [
      "Қазақ тілі және әдебиеті",
      "Орыс тілі және әдебиеті",
      "Шет тілдері және мәдениетаралық коммуникация",
      "Тарих, өлкетану, құқықтық және азаматтық сауаттылық",
      "Этномәдениеттану және мәдени мұра",
      "Технология, өнер, дизайн және креативті индустриялар",
    ],
  },
] as const;

export const RGJK_DIRECTIONS = [
  {
    id: "I",
    label: "І бағыт",
    sections: [
      "Математика. Қолданбалы математика",
      "Физика. Инженерлік ғылымдар",
      "Робототехника. STEM",
      "Жер және ғарыш туралы ғылым. Астрономия",
      "Ақпараттық жүйелер мен технологиялар. Есептеу нейроғылымы",
      "Креативті индустрия",
      "Химия. Қоршаған орта химиясы",
      "Биология және өмір туралы ғылымдар. Биохимия",
      "Экология",
      "География және туризм",
      "Экономика және қаржы",
    ],
  },
  {
    id: "II",
    label: "ІІ бағыт",
    sections: [
      "Тіл білімі (қазақ тілі)",
      "Тіл білімі (орыс тілі)",
      "Тіл білімі (ағылшын тілі)",
      "Әдебиет (қазақ)",
      "Әдебиет (орыс)",
      "Әдебиет (әлем)",
      "Тарих. Адам және қоғам",
      "Дүниежүзілік мәдени мұра. Түркітілдес елдер мен қазақ халқының мәдениеті",
      "Әлеуметтік желілер және маркетинг",
    ],
  },
] as const;

export const ZERDE_SECTIONS = ZERDE_DIRECTIONS.flatMap((d) => d.sections);
export const RGJK_SECTIONS = RGJK_DIRECTIONS.flatMap((d) => d.sections);

export const STEAM_DIRECTIONS = [
  {
    id: "steam",
    label: "STEAM бағыттары",
    sections: [
      "Science · ғылым",
      "Technology · технология",
      "Engineering · инженерия",
      "Arts · өнер және дизайн",
      "Mathematics · математика",
    ],
  },
] as const;

export function directionsFor(contest: Contest) {
  if (contest === "steam") return STEAM_DIRECTIONS;
  if (contest === "zerde" || contest === "schoolZerde") return ZERDE_DIRECTIONS;
  return RGJK_DIRECTIONS;
}

export function placeSection(contest: Contest, section: string, direction?: string) {
  const dirs = directionsFor(contest);
  const named = dirs.find((d) => (d.sections as readonly string[]).includes(section));
  const picked = dirs.find((d) => d.id === direction);
  if (picked && (picked.sections as readonly string[]).includes(section)) return { direction: picked.id, section };
  if (named) return { direction: named.id, section };
  if (picked) return { direction: picked.id, section: picked.sections[0] };
  return { direction: dirs[0].id, section: dirs[0].sections[0] };
}

export const SECTIONS = [...ZERDE_SECTIONS, ...RGJK_SECTIONS] as const;

export function contestFamily(contest: Contest): "zerde" | "rgjk" | "steam" {
  if (contest === "steam") return "steam";
  if (contest === "rgjk") return "rgjk";
  return "zerde";
}

export function contestLabel(contest: Contest) {
  if (contest === "steam") return "STEAM · мектепішілік";
  if (contest === "schoolZerde") return "Зерде · мектепішілік · 5–8";
  if (contest === "rgjk") return "РҒЖК / Дарын";
  return "Зерде";
}

export const STEAM_POINTS: Indicator[] = [
  { id: "s1", group: "STEAM · 30", text: "Кемінде екі бағыт байланысқан", max: 5 },
  { id: "s2", group: "STEAM · 30", text: "Arts шешімді өзгертеді, безендіру емес", max: 5 },
  { id: "s3", group: "STEAM · 30", text: "Прототип сыналған", max: 5 },
  { id: "s4", group: "STEAM · 30", text: "Бір сәтсіз сынақтан кейін қайта жасалған", max: 5 },
  { id: "s5", group: "STEAM · 30", text: "Шынайы пайдаланушы бар", max: 5 },
  { id: "s6", group: "STEAM · 30", text: "Рөлдер бөлінген", max: 5 },
];

export function rubricFor(profile: Profile): Indicator[] {
  if (profile.contest === "steam") return STEAM_POINTS;
  if (profile.contest === "rgjk") return rgjkIndicators(profile.kind);
  return ZERDE_POINTS;
}

export function steamGate(profile: Profile, uploads?: Record<string, { dataUrl?: string }>) {
  const missing: string[] = [];
  const tracks = profile.steamTracks ?? [];
  if (tracks.length < 2) missing.push("Кемінде екі бағыт");
  if (!tracks.includes("art")) missing.push("Arts бағыты");
  if ((profile.steamArt || "").trim().length < 8) missing.push("Arts шешімді қалай өзгертеді");
  if ((profile.steamTest || "").trim().length < 8) missing.push("Прототип сынағы");
  if ((profile.steamImprove || "").trim().length < 8) missing.push("Сәтсіздіктен кейін қайта жасау");
  if ((profile.steamAudience || "").trim().length < 3) missing.push("Шынайы пайдаланушы");
  if ((profile.steamRoles || "").trim().length < 3) missing.push("Рөлдер");
  if (!Object.entries(uploads ?? {}).some(([id, file]) => file?.dataUrl && (id === "proto" || id.startsWith("step:build") || id.startsWith("step:test")))) missing.push("Прототиптің суреті");
  return { ok: missing.length === 0, missing };
}

export function stageIso(
  level: "school" | "district" | "region",
  contest: Contest,
  school?: { stageSchool?: string; stageDistrict?: string; stageRegion?: string; steamDefense?: string },
) {
  if (level === "school") return school?.stageSchool || school?.steamDefense || "";
  if (level === "district") {
    if (school?.stageDistrict) return school.stageDistrict;
    if (contest === "rgjk" || contest === "steam") return "2026-11-05T23:59:59+05:00";
    return "";
  }
  if (school?.stageRegion) return school.stageRegion;
  if (contest === "rgjk" || contest === "steam") return "2026-11-17T09:00:00+05:00";
  if (contest === "zerde" || contest === "schoolZerde") return "2026-11-25T09:00:00+05:00";
  return "";
}

export const ZERDE_KINDS: { id: Kind; label: string }[] = [
  { id: "research", label: "Зерттеу жобасы" },
  { id: "engineering", label: "Инженерлік жоба" },
  { id: "digital", label: "Цифрлық жоба" },
  { id: "social", label: "Әлеуметтік-гуманитарлық" },
  { id: "creative", label: "Шығармашылық-зерттеу" },
  { id: "theoretical", label: "Теориялық" },
];

export const RGJK_KINDS: { id: Kind; label: string }[] = [
  { id: "scientific", label: "Ғылыми" },
  { id: "applied", label: "Қолданбалы (техникалық)" },
  { id: "theoretical", label: "Теориялық" },
];

export type Indicator = { id: string; group: string; text: string; max: number };

const METHOD: Indicator[] = [
  {
    id: "m1",
    group: "2. Зерттеу әдіснамасы · 15",
    text: "Мақсат пен міндеттерге сай нақты жоспар бар",
    max: 5,
  },
  {
    id: "m2",
    group: "2. Зерттеу әдіснамасы · 15",
    text: "Әдіс пен құрал (ЖИ болса, соны қоса) міндетке сай; айнымалы мен бақылау шарты айқын",
    max: 5,
  },
  {
    id: "m3",
    group: "2. Зерттеу әдіснамасы · 15",
    text: "Балама әдісті біледі және өз таңдауын негіздейді",
    max: 5,
  },
];

const NOVELTY: Indicator[] = [
  { id: "n1", group: "4. Жаңалық және маңыздылық · 20", text: "Идея мен шешу тәсілі бірегей", max: 5 },
  {
    id: "n2",
    group: "4. Жаңалық және маңыздылық · 20",
    text: "Нәтиже жаңа; қолданбалыда — аналогтан артықшылығы бар",
    max: 5,
  },
  {
    id: "n3",
    group: "4. Жаңалық және маңыздылық · 20",
    text: "Ғылыми, практикалық немесе әлеуметтік маңызы бар",
    max: 5,
  },
  {
    id: "n4",
    group: "4. Жаңалық және маңыздылық · 20",
    text: "Жалғастырудың болашағы айқын",
    max: 5,
  },
];

const DEFENSE: Indicator[] = [
  {
    id: "d1",
    group: "5. Қорғау және сұраққа жауап · 30",
    text: "Баяндама қисынды, негізгі нәтиже уақытында айтылған",
    max: 5,
  },
  {
    id: "d2",
    group: "5. Қорғау және сұраққа жауап · 30",
    text: "Стенд нәтижені көрсетеді: график, схема, сурет нөмірлі және атаулы",
    max: 5,
  },
  {
    id: "d3",
    group: "5. Қорғау және сұраққа жауап · 30",
    text: "Автор ғылыми негіз бен ұғымдарды түсінеді",
    max: 5,
  },
  {
    id: "d4",
    group: "5. Қорғау және сұраққа жауап · 30",
    text: "Сұраққа жауап толық, нақты, дәйекті",
    max: 5,
  },
  {
    id: "d5",
    group: "5. Қорғау және сұраққа жауап · 30",
    text: "Нәтиже мен қорытындының шектеуін түсінеді",
    max: 5,
  },
  {
    id: "d6",
    group: "5. Қорғау және сұраққа жауап · 30",
    text: "Дербестік: өзі орындағанын растайды; командада әркім үлесін түсіндіреді",
    max: 5,
  },
];

export function rgjkIndicators(kind: Kind): Indicator[] {
  const applied = kind === "applied";
  const theoretical = kind === "theoretical";
  const block1: Indicator[] = applied
    ? [
        {
          id: "b1",
          group: "1. Зерттеу міндетін қою · 15",
          text: "Мақсат және практикалық міндет анық, бірмәнді",
          max: 5,
        },
        {
          id: "b2",
          group: "1. Зерттеу міндетін қою · 15",
          text: "Шешімнің қажеттілігі негізделген, тұтынушысы аталған",
          max: 5,
        },
        {
          id: "b3",
          group: "1. Зерттеу міндетін қою · 15",
          text: "Аналогты ескеріп, шешімге қойылатын талап жазылған",
          max: 5,
        },
      ]
    : [
        {
          id: "b1",
          group: "1. Зерттеу міндетін қою · 15",
          text: "Мәселе мен мақсат анық, бірмәнді тұжырымдалған",
          max: 5,
        },
        {
          id: "b2",
          group: "1. Зерттеу міндетін қою · 15",
          text: "Өзектілік ғылыми әдебиетке сүйенеді, тек ғылыми-көпшілікке емес",
          max: 5,
        },
        {
          id: "b3",
          group: "1. Зерттеу міндетін қою · 15",
          text: "Тексерілетін гипотеза немесе зерттеу сұрағы бар",
          max: 5,
        },
      ];
  const block3: Indicator[] = applied
    ? [
        { id: "e1", group: "3. Орындалуы және нәтиже · 20", text: "Жұмыс жоспары толық орындалған", max: 5 },
        {
          id: "e2",
          group: "3. Орындалуы және нәтиже · 20",
          text: "Талапқа сай прототип (модель, бағдарлама, өнім) жасалған",
          max: 5,
        },
        {
          id: "e3",
          group: "3. Орындалуы және нәтиже · 20",
          text: "Прототип сыналған, нәтижесі тіркелген",
          max: 5,
        },
        {
          id: "e4",
          group: "3. Орындалуы және нәтиже · 20",
          text: "Қорытынды сынақ нәтижесімен негізделген және мақсатқа сай",
          max: 5,
        },
      ]
    : [
        { id: "e1", group: "3. Орындалуы және нәтиже · 20", text: "Зерттеу жоспары толық орындалған", max: 5 },
        theoretical
          ? {
              id: "e2",
              group: "3. Орындалуы және нәтиже · 20",
              text: "Дәлелдеу қатаң және толық",
              max: 5,
            }
          : {
              id: "e2",
              group: "3. Орындалуы және нәтиже · 20",
              text: "Дерек жүйелі, көлемі жеткілікті, қайталанымдылық көзделген",
              max: 5,
            },
        theoretical
          ? {
              id: "e3",
              group: "3. Орындалуы және нәтиже · 20",
              text: "Математикалық пайымдау дұрыс",
              max: 5,
            }
          : {
              id: "e3",
              group: "3. Орындалуы және нәтиже · 20",
              text: "Дерек математикалық немесе статистикалық әдіспен дұрыс өңделген",
              max: 5,
            },
        {
          id: "e4",
          group: "3. Орындалуы және нәтиже · 20",
          text: "Қорытынды дерекке сүйенеді; қосалқы дерек болса, көзі көрсетілген",
          max: 5,
        },
      ];
  return [...block1, ...METHOD, ...block3, ...NOVELTY, ...DEFENSE];
}

export type ZerdeCriterion = {
  id: string;
  title: string;
  text: string;
  max: number;
  personal: boolean;
};

export const ZERDE: ZerdeCriterion[] = [
  {
    id: "z1",
    title: "Мәселе, сұрақ, өзектілік",
    text: "Сұрақ нақты. Тақырып өмірмен, оқумен немесе практикалық қажеттілікпен байланысты.",
    max: 10,
    personal: false,
  },
  {
    id: "z2",
    title: "Мақсат, міндет, болжам, логика",
    text: "Мақсат сұраққа сай. Кезеңдер дәйекті. Қажет болса, болжам бар.",
    max: 10,
    personal: false,
  },
  {
    id: "z3",
    title: "Әдіс, жоспар, қауіпсіздік, этика",
    text: "Жасқа сай кемінде бір әдіс дұрыс қолданылған. Жоспар бар. Қауіпсіздік пен этика сақталған.",
    max: 15,
    personal: false,
  },
  {
    id: "z4",
    title: "Дерек, талдау, нәтиже",
    text: "Деректі, бақылауды, модельді немесе өнімді оқушы өзі жинаған. Салыстыру және көрнекі ұсыну бар.",
    max: 20,
    personal: false,
  },
  {
    id: "z5",
    title: "Құжат, дереккөз, адалдық, ЖИ",
    text: "Күнделік жүйелі. Кемінде үш сенімді дереккөз. Сілтеме дұрыс. Көмек пен ЖИ ашық. Командада үлес парағы күнделікке сай.",
    max: 15,
    personal: false,
  },
  {
    id: "z6",
    title: "Қорытынды, маңыз, шектеу, рефлексия",
    text: "Қорытынды нәтижеге сүйенеді. Қолдану мүмкіндігі, шектеу және «нені үйрендім» бар.",
    max: 10,
    personal: false,
  },
  {
    id: "z7",
    title: "Презентация",
    text: "Қысқа, дәйекті, көрнекі. Жасқа сай ұғым. Белгіленген уақыт сақталған. Әр автор жеке.",
    max: 10,
    personal: true,
  },
  {
    id: "z8",
    title: "Сұрақ, түсіну, авторлық үлес",
    text: "Жауап пен түсіну — 5-ке дейін. Өз ісін түсіндіру және үлесті растау — 5-ке дейін.",
    max: 10,
    personal: true,
  },
];

export const ZERDE_POINTS: Indicator[] = [
  { id: "zp1", group: "Мәселе · 10", text: "Мәселе нақты тұжырымдалған", max: 5 },
  { id: "zp2", group: "Мәселе · 10", text: "Тақырып өмірмен, оқумен немесе практикалық қажеттілікпен байланысты", max: 5 },
  { id: "zp3", group: "Мақсат · 10", text: "Мақсат зерттеу сұрағына сай", max: 5 },
  { id: "zp4", group: "Мақсат · 10", text: "Кезеңдер дәйекті, қажет болса болжам бар", max: 5 },
  { id: "zp5", group: "Әдіс · 15", text: "Жасқа сай кемінде бір әдіс дұрыс қолданылған", max: 5 },
  { id: "zp6", group: "Әдіс · 15", text: "Жоспар жазылған", max: 5 },
  { id: "zp7", group: "Әдіс · 15", text: "Қауіпсіздік пен этика сақталған", max: 5 },
  { id: "zp8", group: "Дерек · 20", text: "Деректі, бақылауды немесе өнімді оқушы өзі жинаған", max: 5 },
  { id: "zp9", group: "Дерек · 20", text: "Салыстыру немесе талдау бар", max: 5 },
  { id: "zp10", group: "Дерек · 20", text: "Нәтиже көрнекі ұсынылған", max: 5 },
  { id: "zp11", group: "Дерек · 20", text: "Нәтиже нақты тұжырымдалған", max: 5 },
  { id: "zp12", group: "Құжат · 15", text: "Күнделік жүйелі жүргізілген", max: 5 },
  { id: "zp13", group: "Құжат · 15", text: "Кемінде үш дереккөз бар, сілтеме дұрыс", max: 5 },
  { id: "zp14", group: "Құжат · 15", text: "Көмек пен ЖИ ашық көрсетілген", max: 5 },
  { id: "zp15", group: "Қорытынды · 10", text: "Қорытынды алынған нәтижеге сүйенеді", max: 5 },
  { id: "zp16", group: "Қорытынды · 10", text: "Шектеу және «нені үйрендім» бар", max: 5 },
  { id: "zp17", group: "Презентация · 10", text: "Баяндама қысқа, дәйекті және уақытында", max: 5 },
  { id: "zp18", group: "Презентация · 10", text: "Ұғым жасқа сай, әр автор жеке сөйлейді", max: 5 },
  { id: "zp19", group: "Сұрақ · 10", text: "Сұраққа жауап толық, түсінігі бар", max: 5 },
  { id: "zp20", group: "Сұрақ · 10", text: "Өз ісін және үлесін түсіндіреді", max: 5 },
];

export type StepDef = {
  id: string;
  n: number;
  title: string;
  lead: string;
  fields: { key: string; label: string; area?: boolean; placeholder: string }[];
  jump?: ViewId;
};

export type ViewId =
  | "home"
  | "project"
  | "steps"
  | "idea"
  | "score"
  | "diary"
  | "stand"
  | "defense"
  | "docs"
  | "format"
  | "quiz"
  | "class"
  | "review"
  | "school"
  | "manage"
  | "risks"
  | "report"
  | "directory"
  | "work";

export const STEPS: StepDef[] = [
  {
    id: "idea",
    n: 1,
    title: "Идея таңдау",
    lead: "Секцияға, жасқа және жоба түріне сай бір мәселе. Ұран емес, тексерілетін сұрақ.",
    jump: "idea",
    fields: [
      { key: "problem", label: "Мәселе немесе практикалық міндет", placeholder: "Не бұзылған, кімге керек" },
      { key: "question", label: "Сұрақ, гипотеза немесе талап", placeholder: "Нені тексересің / қандай талап қоясың" },
      { key: "why", label: "Өзектілік неге сүйенеді", placeholder: "Ғылыми дереккөз, аналог немесе өмірлік қажеттілік" },
    ],
  },
  {
    id: "plan",
    n: 2,
    title: "Жоспар",
    lead: "Мақсат міндетке сай болсын. Балама әдісті де жаз — қазылар соны сұрайды.",
    fields: [
      { key: "goal", label: "Мақсат", placeholder: "Бір сөйлем" },
      { key: "tasks", label: "Міндеттер", area: true, placeholder: "3–5 нақты қадам" },
      { key: "methods", label: "Әдіс және баламасы", area: true, placeholder: "Неге осы әдіс, неге басқасы емес" },
      { key: "time", label: "Уақыт кестесі", placeholder: "Әр кезеңнің мерзімі" },
    ],
  },
  {
    id: "diary",
    n: 3,
    title: "Зерттеу күнделігі",
    lead: "Идеядан нәтижеге дейін: күн, іс, дерек, өзгеріс, сәтсіз сынақ, рефлексия. Командада бір ортақ күнделік.",
    jump: "diary",
    fields: [],
  },
  {
    id: "data",
    n: 4,
    title: "Дерек немесе сынақ",
    lead: "Ғылымида — жүйелі дерек және қайталаным. Қолданбалыда — прототип және сынақ. Теориялықта — дәлел.",
    fields: [
      { key: "collected", label: "Не жиналды немесе не жасалды", area: true, placeholder: "Өлшем, бақылау, прототип, дәлел" },
      { key: "check", label: "Қайталау, сынақ немесе дәлелдің әлсіз жері", area: true, placeholder: "Нені қайталадың, не өтпеді" },
      { key: "source", label: "Қосалқы дерек болса, көзі", placeholder: "Болмаса: жоқ" },
    ],
  },
  {
    id: "ai",
    n: 5,
    title: "ЖИ декларациясы",
    lead: "Құралдың аты, мақсаты, қалай тексергенің, өз үлесің. ЖИ шешім қабылдамайды.",
    jump: "docs",
    fields: [],
  },
  {
    id: "write",
    n: 6,
    title: "Жұмыс құрылымы",
    lead: "Бөлімдердің әлсіз жерін белгіле. Зерттеу бөлімі, кіріспе, нәтиже, қорытынды және дереккөз «Рәсімдеу» бетінде жазылады.",
    fields: [
      { key: "gap", label: "Қай бөлім әлі әлсіз", area: true, placeholder: "Мысалы: қорытынды дерекке сай емес" },
    ],
  },
  {
    id: "plag",
    n: 7,
    title: "Антиплагиат және адалдық",
    lead: "Плагиат немесе дерек бұрмалау — жұмыс бағаланбайды. Сәтсіз нәтижені жасырма.",
    fields: [
      { key: "note", label: "Анықтама қайда, не тексерілді", placeholder: "Құжат аты, күні" },
    ],
  },
  {
    id: "stand",
    n: 8,
    title: "Стенд",
    lead: "Нәтиже көрінсін. График нөмірлі және атаулы. Аты-жөн, мектеп, логотип, өңір жоқ.",
    jump: "stand",
    fields: [],
  },
  {
    id: "defense",
    n: 9,
    title: "Қорғау",
    lead: "Ең ауыр блок. Уақыт, ұғым, сұрақ, шектеу, дербестік — әрқайсысы бөлек балл.",
    jump: "defense",
    fields: [
      { key: "script", label: "Баяндама қаңқасы", area: true, placeholder: "Мәселе → әдіс → нәтиже → шектеу" },
    ],
  },
  {
    id: "docs",
    n: 10,
    title: "Құжаттар",
    lead: "Зерде республикасына әр құжат жеке PDF, 10 МБ-тан аспайды.",
    jump: "docs",
    fields: [],
  },
];

export const STEAM_STEPS: StepDef[] = [
  {
    id: "need",
    n: 1,
    title: "Пайдаланушы",
    lead: "Кім қолданады және не бұзылған. Постер емес, нақты адам.",
    fields: [
      { key: "problem", label: "Мәселе", placeholder: "Не істемей тұр" },
      { key: "audience", label: "Шынайы пайдаланушы", placeholder: "Сынып, мұғалім, асхана" },
    ],
  },
  {
    id: "tracks",
    n: 2,
    title: "Екі бағыт",
    lead: "Кемінде екі STEAM бағыты. Arts шешімнің өзін өзгертеді, безендіру емес.",
    jump: "project",
    fields: [
      { key: "art", label: "Arts шешімді қалай өзгертеді", area: true, placeholder: "Пішін, интерфейс, этика. Постерді жазба" },
    ],
  },
  {
    id: "analog",
    n: 3,
    title: "Аналог",
    lead: "Бұрын не бар екенін қара. Өз талабыңды сол аналогқа қарсы қой.",
    fields: [
      { key: "known", label: "Белгілі шешім", placeholder: "Не бар, не ұнамайды" },
      { key: "need", label: "Өз шешіміңе талап", placeholder: "Не істеуі керек" },
    ],
  },
  {
    id: "roles",
    n: 4,
    title: "Рөлдер",
    lead: "Командада кім не істейді. Бәрін бір адам жасамасын.",
    fields: [
      { key: "roles", label: "Кім не істейді", area: true, placeholder: "Жинады, сынады, сызды, код жазды" },
    ],
  },
  {
    id: "build",
    n: 5,
    title: "Прототип",
    lead: "Істейтін нұсқа. Суретін осы қадамға қос.",
    fields: [
      { key: "made", label: "Не жасалды", area: true, placeholder: "Модель, бағдарлама, бұйым" },
    ],
  },
  {
    id: "test",
    n: 6,
    title: "Сынақ",
    lead: "Пайдаланушымен немесе өлшеммен тексер. Өтпегенін жасырма.",
    jump: "diary",
    fields: [
      { key: "result", label: "Сынақ нәтижесі", area: true, placeholder: "Не өлшенді, не өтпеді" },
    ],
  },
  {
    id: "redo",
    n: 7,
    title: "Қайта жасау",
    lead: "Бір сәтсіз сынақтан кейін шешім өзгеруі керек.",
    fields: [
      { key: "change", label: "Не өзгерді", area: true, placeholder: "Қай деталь, неге" },
    ],
  },
  {
    id: "show",
    n: 8,
    title: "Көрсету",
    lead: "Прототипті көрсет. Ғылыми стенд, антиплагиат және ЖИ декларациясы бұл байқауда жоқ.",
    jump: "defense",
    fields: [
      { key: "script", label: "Не көрсетесің", area: true, placeholder: "Мәселе → прототип → сынақ → өзгеріс" },
    ],
  },
];

export function stepsFor(contest: Contest): StepDef[] {
  return contest === "steam" ? STEAM_STEPS : STEPS;
}

export function stepFit(
  step: string,
  bag: { fields: Record<string, string>; diary: number; sources: number; scientific: number; stand: string },
): { text: string; ok: boolean }[] {
  const t = (key: string) => (bag.fields[key] ?? "").trim();
  const long = (key: string, n: number) => t(key).length >= n;
  if (step === "need") {
    return [
      { text: "Мәселе жазылған", ok: long("problem", 12) },
      { text: "Шынайы пайдаланушы аталған", ok: long("audience", 3) },
    ];
  }
  if (step === "tracks") return [{ text: "Arts шешімді өзгертеді, постер емес", ok: long("art", 12) }];
  if (step === "analog") return [{ text: "Аналог және талап бар", ok: long("known", 8) && long("need", 8) }];
  if (step === "roles") return [{ text: "Рөлдер бөлінген", ok: long("roles", 8) }];
  if (step === "build") return [{ text: "Прототип сипатталған", ok: long("made", 8) }];
  if (step === "test") return [{ text: "Сынақ нәтижесі жазылған", ok: long("result", 8) }];
  if (step === "redo") return [{ text: "Сәтсіздіктен кейін не өзгергені бар", ok: long("change", 8) }];
  if (step === "show") return [{ text: "Көрсету қаңқасы бар", ok: long("script", 12) }];
  if (step === "idea") {
    return [
      { text: "Мәселе немесе міндет нақты жазылған", ok: long("problem", 16) },
      { text: "Сұрақ, гипотеза немесе талап бар", ok: long("question", 12) },
      { text: "Өзектілік дереккөзге немесе қажеттілікке сүйенеді", ok: long("why", 12) },
    ];
  }
  if (step === "plan") {
    return [
      { text: "Мақсат бір сөйлеммен тұр", ok: long("goal", 8) },
      { text: "Міндеттер жазылған", ok: long("tasks", 16) },
      { text: "Әдіс және баламасы негізделген", ok: long("methods", 16) },
      { text: "Уақыт кестесі бар", ok: long("time", 6) },
    ];
  }
  if (step === "diary") return [{ text: "Күнделікте кемінде бір жазба бар", ok: bag.diary > 0 }];
  if (step === "data") {
    return [
      { text: "Не жиналғаны немесе жасалғаны жазылған", ok: long("collected", 16) },
      { text: "Қайталау, сынақ немесе дәлелдің әлсіз жері бар", ok: long("check", 12) },
    ];
  }
  if (step === "ai") return [];
  if (step === "write") return [{ text: "Әлсіз бөлім аталған", ok: long("gap", 8) }];
  if (step === "plag") return [{ text: "Тексеру анықтамасы туралы жазба бар", ok: long("note", 6) }];
  if (step === "stand") return [{ text: "Стендте нәтиже жазылған", ok: bag.stand.trim().length >= 8 }];
  if (step === "defense") return [{ text: "Баяндама қаңқасы бар", ok: long("script", 20) }];
  return [
    { text: "Әдебиет тізімінде кемінде бір дереккөз бар", ok: bag.sources > 0 },
    { text: "Ішінде ғылыми дереккөз бар", ok: bag.scientific > 0 },
  ];
}

export const STRUCTURE = [
  "Титул",
  "Мазмұны",
  "Аннотация",
  "Кіріспе",
  "Зерттеу бөлімі",
  "Нәтижелер",
  "Қорытынды",
  "Дереккөздер",
  "Қосымша",
];

export type Idea = {
  id: string;
  section: string;
  ages: Age[];
  kinds: Kind[];
  title: string;
  problem: string;
  question: string;
  jury: string;
};

export const IDEAS: Idea[] = [
  {
    id: "math-sleep",
    section: "Математика және қолданбалы математика",
    ages: ["5-8", "9-11"],
    kinds: ["research", "scientific"],
    title: "Ұйқы ұзақтығы мен апталық баға",
    problem: "Сыныпта ұйқы режимі әртүрлі, байланыс сезіледі, бірақ өлшенбеген",
    question: "Ұйқы сағаты мен бір аптадағы баға өзгерісі арасында байланыс бар ма",
    jury: "Гипотеза және статистикалық өңдеу керек. Ғылыми-көпшілік мақала өзектілікті жаппайды.",
  },
  {
    id: "math-proof",
    section: "Математика және қолданбалы математика",
    ages: ["9-11"],
    kinds: ["theoretical"],
    title: "Бөлшектердің бір қасиетін дәлелдеу",
    problem: "Мектеп есебінде байқалатын заңдылық дәлелденбеген",
    question: "Бұл қасиет барлық натурал сан үшін ақиқат па",
    jury: "3-блок дәлелдің қатаңдығы мен пайымдаудың дұрыстығымен бағаланады.",
  },
  {
    id: "phys-heat",
    section: "Физика, ғарыш және Жер туралы ғылымдар",
    ages: ["5-8", "9-11"],
    kinds: ["research", "scientific", "engineering"],
    title: "Сынып терезесіндегі жылу жоғалту",
    problem: "Қыста терезе маңы суық, қай әдіс жылытуды азайтады — белгісіз",
    question: "Жай перде мен шағылыстырғыш қалқан температураны қалай өзгертеді",
    jury: "Айнымалы мен бақылау шартын жаз. Қайталанымды өлшеу керек.",
  },
  {
    id: "phys-proto",
    section: "Физика, ғарыш және Жер туралы ғылымдар",
    ages: ["9-11"],
    kinds: ["applied", "engineering"],
    title: "Шағын желқозғалтқыштың бұрышы",
    problem: "Мектеп ауласындағы жел қондырғысы аз қуат береді",
    question: "Қай қалақ бұрышы берілген желде көбірек кернеу береді",
    jury: "Тұтынушы, аналог, талап, прототип және сынақ хаттамасы керек.",
  },
  {
    id: "info-sort",
    section: "Информатика",
    ages: ["5-8", "9-11"],
    kinds: ["digital", "applied"],
    title: "Кітапхана кезегін қысқартатын бағдарлама",
    problem: "Үзіліс кезінде кітапханада кезек ұзарады",
    question: "Қай брондау ережесі орташа күтуді азайтады",
    jury: "Нәтиже — өзің жетілдірген бағдарлама. Аналогпен салыстыр.",
  },
  {
    id: "stem-water",
    section: "Информатика, жасанды интеллект, робототехника және STEM-инженерия",
    ages: ["2-4", "5-8", "9-11"],
    kinds: ["engineering", "applied", "digital"],
    title: "Топырақ құрғағанда ғана суаратын модель",
    problem: "Гүл үнемі бірдей суарылады, бірде кебеді, бірде шіриді",
    question: "Ылғал датчигі суды қашан ашуы керек",
    jury: "Жасқа сай прототип және сынақ. Сәтсіз сынақты күнделікке жаз.",
  },
  {
    id: "chem-ph",
    section: "Химия",
    ages: ["5-8", "9-11"],
    kinds: ["research", "scientific"],
    title: "Мектеп ауласындағы топырақ қышқылдығы",
    problem: "Бір аулада өсімдік әртүрлі өседі",
    question: "Топырақ pH көрсеткіші төсек бойынша қалай өзгереді",
    jury: "Әдіс, бақылау, қайталау. Қауіпсіздік парағы міндетті.",
  },
  {
    id: "bio-leaf",
    section: "Биология",
    ages: ["2-4", "5-8"],
    kinds: ["research"],
    title: "Жарық пен жапырақ түсі",
    problem: "Сыныптағы өсімдік терезеден алыс жерде бозарады",
    question: "Жарық мөлшері жапырақ түсіне қалай әсер етеді",
    jury: "Бастауышта бір әдіс жеткілікті, бірақ өлшем мен күнделік керек.",
  },
  {
    id: "eco-waste",
    section: "Экология, адам денсаулығы және психология",
    ages: ["2-4", "5-8", "9-11"],
    kinds: ["research", "social", "scientific"],
    title: "Сынып қалдығының бір аптасы",
    problem: "Қалдық бір контейнерге түседі",
    question: "Бір аптада қанша қалдық дұрыс бөлінеді, егер ыдыс белгіленсе",
    jury: "Өмірмен байланыс — Зерде 1-критерийі. Деректі өзің жина.",
  },
  {
    id: "geo-walk",
    section: "Физика, ғарыш және Жер туралы ғылымдар",
    ages: ["5-8", "9-11"],
    kinds: ["research", "scientific"],
    title: "Аула микроклиматы",
    problem: "Мектеп ауласының көлеңкелі және ашық жері әртүрлі жылынады",
    question: "Түскі температура қай нүктеде неше градусқа өзгеше",
    jury: "Карта немесе схема нөмірлі болсын. Қайта өлше.",
  },
  {
    id: "kaz-name",
    section: "Қазақ тілі және әдебиеті",
    ages: ["5-8", "9-11"],
    kinds: ["creative", "research"],
    title: "Ауладағы көше атауларының мағынасы",
    problem: "Жергілікті атаудың шығу төркіні ұмытылған",
    question: "Атаулар қай мағыналық топқа жиірек жатады",
    jury: "Кемінде үш дереккөз және сілтеме. Ауызша әңгіме де көзімен жазылады.",
  },
  {
    id: "hist-oral",
    section: "Тарих",
    ages: ["5-8", "9-11"],
    kinds: ["creative", "research", "scientific"],
    title: "Отбасылық заттың тарихы",
    problem: "Үйдегі ескі заттың қай жылға жататыны белгісіз",
    question: "Бұл зат ауыл тарихының қай кезеңін көрсетеді",
    jury: "Дереккөзді ажырат: естелік, мұрағат, кітап. ЖИ-мен жазылған мәтінді тексер.",
  },
  {
    id: "econ-price",
    section: "Экономика",
    ages: ["9-11"],
    kinds: ["scientific", "social"],
    title: "Асхана бағасы мен таңдау",
    problem: "Арзан тағам жиі қалады, қымбаты бітеді — себебі анық емес",
    question: "Баға өзгерісі бір аптадағы таңдауды қалай өзгертеді",
    jury: "Тұтынушы — оқушы. Деректі бұрмалама, сәтсіз күнді қалдыр.",
  },
  {
    id: "psy-focus",
    section: "Экология, адам денсаулығы және психология",
    ages: ["5-8", "9-11"],
    kinds: ["social", "research", "scientific"],
    title: "Үзіліс ұзақтығы мен келесі сабақтағы зейін",
    problem: "Қысқа үзілістен кейін сынып әр түрлі жиналады",
    question: "Қысқа қозғалыс үзілісі зейін тапсырмасының нәтижесін өзгерте ме",
    jury: "Сауалнама болса келісім керек. Этика парағын толтыр.",
  },
];

export type Question = { id: string; contest: "both" | Contest; kinds?: Kind[]; text: string };

export const QUESTIONS: Question[] = [
  { id: "q1", contest: "both", text: "Нәтиженің шектеуі не? Нені әлі дәлелдемедің?" },
  { id: "q2", contest: "both", text: "Қай қадамды өзің жасадың, қайда көмек алдың?" },
  { id: "q3", contest: "both", text: "ЖИ қолдандың ба? Нәтижені қалай тексердің?" },
  { id: "q4", contest: "both", text: "Стендтегі графиктің нөмірі мен атауы бар ма? Атың жоқ па?" },
  { id: "q5", contest: "rgjk", text: "Неге осы әдіс? Баламасын білесің бе?" },
  {
    id: "q6",
    contest: "rgjk",
    kinds: ["scientific", "theoretical"],
    text: "Қандай нәтиже гипотезаңды жоққа шығарар еді?",
  },
  {
    id: "q7",
    contest: "rgjk",
    kinds: ["scientific"],
    text: "Деректі қайталасаң, нәтиже сақтала ма?",
  },
  {
    id: "q8",
    contest: "rgjk",
    kinds: ["applied", "engineering"],
    text: "Прототип қай талапты өтпеді? Сынақ қайда тіркелген?",
  },
  {
    id: "q9",
    contest: "rgjk",
    kinds: ["applied"],
    text: "Аналогтан артықшылығы қандай өлшемде?",
  },
  {
    id: "q10",
    contest: "rgjk",
    kinds: ["theoretical"],
    text: "Дәлелдің қай қадамы ең осал?",
  },
  { id: "q11", contest: "zerde", text: "Зерттеу сұрағыңды бір сөйлеммен айт." },
  { id: "q12", contest: "zerde", text: "Қандай әдіс қолдандың және ол жасыңа сай ма?" },
  { id: "q13", contest: "zerde", text: "Сәтсіз сынақ болды ма? Ол күнделікте бар ма?" },
  { id: "q14", contest: "zerde", text: "Үш дереккөзді ата. Қайсысы сенікі емес?" },
  { id: "q15", contest: "steam", text: "Arts шешімнің қай жерін өзгертті? Постерді айтпа." },
  { id: "q16", contest: "steam", text: "Прототип қай сынақтан өтпеді және содан кейін не өзгердің?" },
  { id: "q17", contest: "steam", text: "Пайдаланушы кім және командада кім не істеді?" },
];

export const ETHICS = [
  { id: "safe", label: "Тәжірибе жасқа сай және қауіпсіз" },
  { id: "consent", label: "Сауалнама болса, қатысушының келісімі бар" },
  { id: "harm", label: "Адамға, жануарға және табиғатқа зиян жоқ" },
  { id: "data", label: "Дерек бұрмаланбаған, сәтсіз нәтиже жасырылмаған" },
  { id: "plag", label: "Бөтен мәтін сілтемесіз алынбаған" },
];

export type DocItem = { id: string; label: string };

export function documentsFor(profile: Profile): DocItem[] {
  if (profile.contest === "steam") {
    return [
      { id: "proto", label: "Прототиптің суреті — жоқ болса көрсетуге жіберілмейді" },
      { id: "diary", label: "Сынақ жазбасы: не өтпеді, содан кейін не өзгерді" },
    ];
  }
  if (profile.contest === "zerde" || profile.contest === "schoolZerde") {
    const base: DocItem[] = [
      { id: "work", label: "Жұмыс мәтіні — жеке PDF, 10 МБ-тан аспайды" },
      { id: "ann", label: "Аннотация" },
      { id: "sup", label: "Ғылыми жетекшінің пікірі" },
      { id: "plag", label: "Мәтіндік сәйкестік анықтамасы (антиплагиат)" },
      { id: "ai", label: "ЖИ пайдалану туралы декларация" },
      { id: "eth", label: "Этика және қауіпсіздік бақылау парағы" },
      { id: "diary", label: "Зерттеу күнделігі" },
    ];
    if (profile.team) {
      base.push({ id: "share", label: "Авторлық үлес парағы — күнделікпен сәйкес" });
    }
    return base;
  }
  return [
    { id: "app", label: "Өтінім: ИИН, жоба түрі, секция, жетекші" },
    { id: "work", label: "Жұмыстың электрондық нұсқасы" },
    { id: "plag", label: "Антиплагиат анықтамасы" },
    { id: "ai", label: "ЖИ декларациясы" },
    { id: "stand", label: "Стенд: аты-жөн, мектеп, логотип, өңір жоқ" },
  ];
}

export const DEADLINES: { contest: Contest; when: string; iso: string; text: string }[] = [
  { contest: "rgjk", when: "5 қараша", iso: "2026-11-05T23:59:59+05:00", text: "Аудандық кезең аяқталады" },
  { contest: "rgjk", when: "10 қараша", iso: "2026-11-10T23:59:59+05:00", text: "Облыстыққа құжат" },
  { contest: "rgjk", when: "17 қараша", iso: "2026-11-17T09:00:00+05:00", text: "РҒЖК облыстық кезең" },
  { contest: "zerde", when: "16 қараша", iso: "2026-11-16T23:59:59+05:00", text: "Зерде облыстыққа құжат" },
  { contest: "zerde", when: "25 қараша", iso: "2026-11-25T09:00:00+05:00", text: "Зерде облыстық кезең" },
  { contest: "steam", when: "5 қараша", iso: "2026-11-05T23:59:59+05:00", text: "Аудандық кезеңге дайындық" },
  { contest: "steam", when: "10 қараша", iso: "2026-11-10T23:59:59+05:00", text: "Облыстық құжатқа дайындық" },
  { contest: "steam", when: "17 қараша", iso: "2026-11-17T09:00:00+05:00", text: "РҒЖК облыстық кезеңіне дайындық" },
];

export function fmt(n: number) {
  const r = Math.round(n * 100) / 100;
  return String(r).replace(".", ",");
}

export function todayISO() {
  const d = new Date();
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
}

export function shiftISO(iso: string, days: number) {
  const d = new Date(iso + "T12:00:00");
  d.setDate(d.getDate() + days);
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
}

export function kindLabel(kind: Kind) {
  return [...ZERDE_KINDS, ...RGJK_KINDS].find((k) => k.id === kind)?.label ?? kind;
}
