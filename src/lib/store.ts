import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { loadMemory, saveMemory } from "@/lib/memory";
import { mergeMemory, type MemoryBlob } from "@/lib/memory-merge";
import { deleteDocument, loadDocuments, moveStudentDocuments, saveDocument } from "@/lib/documents";
import {
  type Age,
  type Contest,
  type Kind,
  type Profile,
  type ViewId,
  placeSection,
  todayISO,
  shiftISO,
  steamGate,
} from "@/lib/model";

export type QuizResult = { subject: string; right: number; total: number; passed: boolean; at: string };

export type DiaryEntry = {
  id: string;
  date: string;
  action: string;
  data: string;
  change: string;
  failed: string;
  reflection: string;
  author: string;
};

export type StandItem = {
  id: string;
  src: string;
  panel: "left" | "center" | "right";
  x: number;
  y: number;
  w: number;
  caption: string;
};

export type UploadedDoc = {
  id: string;
  name: string;
  size: number;
  dataUrl: string;
  uploadedAt: string;
};

export type SourceItem = {
  id: string;
  title: string;
  kind: "scientific" | "popular";
};

export type DefenseScript = {
  intro: string;
  method: string;
  result: string;
  end: string;
};

export type Account = {
  id: string;
  role: Role;
  name: string;
  login: string;
  email: string;
  pass: string;
  plain?: string;
  stamp?: number;
  schoolId: string;
  teacherId: string;
};

export type School = {
  id: string;
  name: string;
  code: string;
  methodistId: string;
  steamSelect?: string;
  steamDefense?: string;
  steamNominate?: string;
  stageSchool?: string;
  stageDistrict?: string;
  stageRegion?: string;
};

export type ProjectSnap = {
  profile: Profile;
  stepFields: Record<string, Record<string, string>>;
  stepDone: Record<string, boolean>;
  diary: DiaryEntry[];
  uploads: Record<string, UploadedDoc>;
  ai: AiDecl;
  stand: Stand;
  sources: SourceItem[];
  defenseScript: DefenseScript;
  quiz: QuizResult | null;
};

function hashPass(value: string) {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

function schoolCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

const SEAL = "comfortable-classroom-closed-v1";

async function sealKey() {
  const raw = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(SEAL));
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
}

function bytesToB64(bytes: Uint8Array) {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

function b64ToBytes(value: string) {
  const bin = atob(value);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function sealText(plain: string) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await sealKey(), new TextEncoder().encode(plain)));
  const packed = new Uint8Array(iv.length + cipher.length);
  packed.set(iv, 0);
  packed.set(cipher, iv.length);
  return `seal1:${bytesToB64(packed)}`;
}

async function openText(stored: string) {
  if (!stored.startsWith("seal1:")) return stored;
  const packed = b64ToBytes(stored.slice(6));
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: packed.slice(0, 12) }, await sealKey(), packed.slice(12));
  return new TextDecoder().decode(plain);
}

const sealedStorage = {
  getItem: async (name: string) => {
    const raw = localStorage.getItem(name);
    if (!raw) return null;
    try {
      return await openText(raw);
    } catch {
      return null;
    }
  },
  setItem: async (name: string, value: string) => {
    if (!persistOpen) return;
    try {
      localStorage.setItem(name, await sealText(value));
    } catch {
      /* толы болса да логин серверде қалады */
    }
  },
  removeItem: async (name: string) => {
    if (!persistOpen) return;
    localStorage.removeItem(name);
  },
};

let persistOpen = false;

export function insideSession() {
  const s = useStore.getState();
  return Boolean(s.role && s.session);
}

export type Stand = {
  title: string;
  problem: string;
  goal: string;
  methods: string;
  results: string;
  conclusion: string;
  sources: string;
  figures: { id: string; caption: string }[];
  anonymous: boolean;
  theme: "paper" | "teal" | "white" | "ink";
  items: StandItem[];
};

export type Role = "student" | "teacher" | "jury" | "methodist" | "admin";

const ADMIN_ID = "admin";
const ADMIN_LOGIN = "Admin011";
const ADMIN_PASS = "0111648";

function adminAccount(): Account {
  return {
    id: ADMIN_ID,
    role: "admin",
    name: "Администратор",
    login: ADMIN_LOGIN,
    email: "",
    pass: hashPass(ADMIN_PASS),
    plain: ADMIN_PASS,
    schoolId: "",
    teacherId: "",
  };
}

function viewFor(role: Role): ViewId {
  if (role === "student") return "home";
  if (role === "teacher" || role === "jury") return "class";
  if (role === "admin") return "directory";
  return "school";
}

export type Feedback = {
  note: string;
  status: "open" | "ok" | "revise";
};

export type AiDecl = {
  used: "" | "no" | "yes";
  tools: string;
  version: string;
  stage: string;
  purpose: string;
  queries: string;
  where: string;
  verify: string;
  share: string;
  pagesMarked: boolean;
};

type State = {
  role: Role | null;
  personName: string;
  session: string;
  accounts: Account[];
  schools: School[];
  projects: Record<string, ProjectSnap>;
  selectedStudent: string;
  feedback: Record<string, Feedback>;
  teacherScores: Record<string, Record<string, number>>;
  jury: Record<string, string[]>;
  juryScores: Record<string, Record<string, Record<string, number>>>;
  view: ViewId;
  profile: Profile;
  stepFields: Record<string, Record<string, string>>;
  stepDone: Record<string, boolean>;
  scores: Record<string, number>;
  diary: DiaryEntry[];
  contribution1: string;
  contribution2: string;
  stand: Stand;
  ai: AiDecl;
  checks: Record<string, boolean>;
  literature: "scientific" | "popular" | "none";
  consumer: string;
  analogs: string;
  requirements: string;
  uploads: Record<string, UploadedDoc>;
  sources: SourceItem[];
  defenseScript: DefenseScript;
  defenseMins: 5 | 7;
  rehearsed: boolean;
  quiz: QuizResult | null;
  setQuiz: (quiz: QuizResult) => void;
  setView: (view: ViewId) => void;
  setRole: (role: Role, name: string) => void;
  clearRole: () => void;
  login: (login: string, pass: string) => string;
  ensureAdmin: () => void;
  registerAccount: (input: {
    role: Role;
    name: string;
    login: string;
    email: string;
    pass: string;
    schoolName?: string;
    schoolCode?: string;
    teacherId?: string;
  }) => string;
  setAccountPass: (id: string, pass: string) => void;
  setAccountEmail: (id: string, email: string) => string;
  saveProject: () => void;
  renameSchool: (id: string, name: string) => void;
  regenerateCode: (id: string) => void;
  removeAccount: (id: string) => void;
  reassignStudent: (studentId: string, teacherId: string) => void;
  setPersonName: (name: string) => void;
  selectStudent: (id: string) => void;
  setFeedback: (id: string, patch: Partial<Feedback>) => void;
  setTeacherScore: (studentId: string, criterionId: string, fraction: number) => void;
  setJury: (studentId: string, teacherIds: string[]) => void;
  setJuryScore: (studentId: string, teacherId: string, criterionId: string, fraction: number) => void;
  setSteamDates: (schoolId: string, patch: { steamSelect?: string; steamDefense?: string; steamNominate?: string; stageSchool?: string; stageDistrict?: string; stageRegion?: string }) => void;
  nominateToRgjk: (studentId: string) => string;
  setStaffRole: (id: string, role: "teacher" | "jury") => string;
  createJury: (name: string, login: string, pass: string) => string;
  importJuryFile: (raw: string) => string;
  setContest: (contest: Contest) => void;
  setAge: (age: Age) => void;
  setKind: (kind: Kind) => void;
  patchProfile: (patch: Partial<Profile>) => void;
  setStepField: (step: string, key: string, value: string) => void;
  toggleStep: (step: string) => void;
  setScore: (id: string, fraction: number) => void;
  addDiary: (entry: Omit<DiaryEntry, "id">) => void;
  removeDiary: (id: string) => void;
  setStand: (patch: Partial<Stand>) => void;
  addStandItem: (item: Omit<StandItem, "id">) => void;
  moveStandItem: (id: string, x: number, y: number) => void;
  resizeStandItem: (id: string, w: number) => void;
  removeStandItem: (id: string) => void;
  addFigure: () => void;
  setFigure: (id: string, caption: string) => void;
  removeFigure: (id: string) => void;
  setAi: (patch: Partial<AiDecl>) => void;
  toggleCheck: (id: string) => void;
  setLiterature: (v: State["literature"]) => void;
  setExtra: (key: "consumer" | "analogs" | "requirements", value: string) => void;
  setUpload: (doc: UploadedDoc) => void;
  removeUpload: (id: string) => void;
  addSource: (title: string, kind: SourceItem["kind"]) => void;
  setSource: (id: string, patch: Partial<SourceItem>) => void;
  removeSource: (id: string) => void;
  setDefenseScript: (patch: Partial<DefenseScript>) => void;
  setContribution: (which: 1 | 2, value: string) => void;
  setDefenseMins: (m: 5 | 7) => void;
  markRehearsed: () => void;
  applyIdea: (title: string, problem: string, question: string) => void;
};

const emptyProfile: Profile = {
  contest: "zerde",
  age: "5-8",
  kind: "research",
  direction: "jmb",
  section: "Математика және қолданбалы математика",
  title: "",
  team: false,
  author1: "",
  author2: "",
  author3: "",
  steamTracks: [],
  steamArt: "",
  steamAudience: "",
  steamOrient: "",
  steamResearch: "",
  steamTest: "",
  steamImprove: "",
  steamRoles: "",
};

const emptyStand: Stand = {
  title: "",
  problem: "",
  goal: "",
  methods: "",
  results: "",
  conclusion: "",
  sources: "",
  figures: [],
  anonymous: false,
  theme: "paper",
  items: [],
};

function blankWork() {
  return {
    profile: emptyProfile,
    stepFields: {} as Record<string, Record<string, string>>,
    stepDone: {} as Record<string, boolean>,
    scores: {} as Record<string, number>,
    diary: [] as DiaryEntry[],
    contribution1: "",
    contribution2: "",
    stand: emptyStand,
    ai: { used: "" as const, tools: "", version: "", stage: "", purpose: "", queries: "", where: "", verify: "", share: "", pagesMarked: false },
    checks: {} as Record<string, boolean>,
    literature: "none" as const,
    consumer: "",
    analogs: "",
    requirements: "",
    uploads: {} as Record<string, UploadedDoc>,
    sources: [] as SourceItem[],
    defenseScript: { intro: "", method: "", result: "", end: "" },
    defenseMins: 7 as const,
    rehearsed: false,
    quiz: null as QuizResult | null,
  };
}

export const useStore = create<State>()(
  persist(
    (set) => ({
      view: "home",
      role: null,
      personName: "",
      session: "",
      accounts: [adminAccount()],
      schools: [],
      projects: {},
      selectedStudent: "",
      feedback: {},
      teacherScores: {},
      jury: {},
      juryScores: {},
      profile: emptyProfile,
      stepFields: {},
      stepDone: {},
      scores: {},
      diary: [],
      contribution1: "",
      contribution2: "",
      stand: emptyStand,
      ai: { used: "", tools: "", version: "", stage: "", purpose: "", queries: "", where: "", verify: "", share: "", pagesMarked: false },
      checks: {},
      literature: "none",
      consumer: "",
      analogs: "",
      requirements: "",
      uploads: {},
      sources: [],
      defenseScript: { intro: "", method: "", result: "", end: "" },
      defenseMins: 7,
      rehearsed: false,
      quiz: null,
      setView: (view) => set({ view }),
      setRole: (role, name) => set({ role, personName: name, view: "home", selectedStudent: "" }),
      clearRole: () => {
        const s = useStore.getState();
        if (s.role === "student" && s.session) s.saveProject();
        set({ role: null, personName: "", session: "", view: "home", selectedStudent: "", ...blankWork() });
      },
      login: (login, pass) => {
        const before = useStore.getState();
        if (before.role === "student" && before.session) before.saveProject();
        before.ensureAdmin();
        const s = useStore.getState();
        const key = login.trim().toLowerCase();
        const account = s.accounts.find((a) => (a.login.toLowerCase() === key || (a.email && a.email === key)) && a.pass === hashPass(pass));
        if (!account) return "Логин, пошта немесе пароль қате";
        const snap = account.role === "student" ? s.projects[account.id] : undefined;
        set({
          role: account.role,
          personName: account.name,
          session: account.id,
          view: viewFor(account.role),
          selectedStudent: "",
          ...blankWork(),
          ...(snap
            ? {
                profile: snap.profile,
                stepFields: snap.stepFields,
                stepDone: snap.stepDone,
                diary: snap.diary,
                uploads: snap.uploads,
                ai: snap.ai,
                stand: snap.stand,
                sources: snap.sources,
                defenseScript: snap.defenseScript,
                quiz: snap.quiz ?? null,
              }
            : {}),
        });
        return "";
      },
      ensureAdmin: () =>
        set((s) => ({
          accounts: [adminAccount(), ...s.accounts.filter((a) => a.id !== ADMIN_ID && a.login.toLowerCase() !== ADMIN_LOGIN.toLowerCase())],
        })),
      registerAccount: (input) => {
        const login = input.login.trim().toLowerCase();
        const email = input.email.trim().toLowerCase();
        if (input.role === "admin") return "Әкімші бөлек тіркелмейді";
        if (login.length < 3) return "Логин кемінде 3 таңба";
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Эл. поштаны дұрыс жазыңыз";
        if (input.pass.length < 4) return "Пароль кемінде 4 таңба";
        if (!input.name.trim()) return "Атыңызды жазыңыз";
        const s = useStore.getState();
        if (login === ADMIN_LOGIN.toLowerCase() || s.accounts.some((a) => a.login.toLowerCase() === login)) return "Бұл логин бос емес";
        if (email && s.accounts.some((a) => a.email === email)) return "Бұл пошта бос емес";
        const id = crypto.randomUUID();
        if (input.role === "methodist") {
          if (!input.schoolName?.trim()) return "Мектеп атауын жазыңыз";
          const school: School = { id: crypto.randomUUID(), name: input.schoolName.trim(), code: schoolCode(), methodistId: id };
          const account: Account = { id, role: "methodist", name: input.name.trim(), login, email, pass: hashPass(input.pass), plain: input.pass, stamp: Date.now(), schoolId: school.id, teacherId: "" };
          set({ accounts: [...s.accounts, account], schools: [...s.schools, school], role: "methodist", personName: account.name, session: id, view: "school", selectedStudent: "", ...blankWork() });
          return "";
        }
        const school = s.schools.find((x) => x.code === (input.schoolCode ?? "").trim().toUpperCase());
        if (!school) return "Мектеп коды қате";
        if (input.role === "student" && !input.teacherId) return "Мұғалімді таңдаңыз";
        const account: Account = {
          id,
          role: input.role,
          name: input.name.trim(),
          login,
          email,
          pass: hashPass(input.pass),
          plain: input.pass,
          stamp: Date.now(),
          schoolId: school.id,
          teacherId: input.teacherId ?? "",
        };
        set({
          accounts: [...s.accounts, account],
          role: account.role,
          personName: account.name,
          session: id,
          view: viewFor(account.role),
          selectedStudent: "",
          ...blankWork(),
        });
        return "";
      },
      setAccountPass: (id, pass) =>
        set((s) => ({ accounts: s.accounts.map((a) => (a.id === id ? { ...a, pass: hashPass(pass), plain: pass, stamp: Date.now() } : a)) })),
      setAccountEmail: (id, email) => {
        const next = email.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next)) return "Эл. поштаны дұрыс жазыңыз";
        const s = useStore.getState();
        if (s.accounts.some((a) => a.email === next && a.id !== id)) return "Бұл пошта бос емес";
        set({ accounts: s.accounts.map((a) => (a.id === id ? { ...a, email: next } : a)) });
        return "";
      },
      saveProject: () => {
        const s = useStore.getState();
        if (!s.session || s.role !== "student") return;
        set({
          projects: {
            ...s.projects,
            [s.session]: {
              profile: s.profile,
              stepFields: s.stepFields,
              stepDone: s.stepDone,
              diary: s.diary,
              uploads: s.uploads,
              ai: s.ai,
              stand: s.stand,
              sources: s.sources,
              defenseScript: s.defenseScript,
              quiz: s.quiz,
            },
          },
        });
      },
      renameSchool: (id, name) =>
        set((s) => ({ schools: s.schools.map((x) => (x.id === id ? { ...x, name: name.trim() || x.name } : x)) })),
      regenerateCode: (id) =>
        set((s) => ({ schools: s.schools.map((x) => (x.id === id ? { ...x, code: schoolCode() } : x)) })),
      removeAccount: (id) =>
        set((s) => {
          if (id === s.session || id === ADMIN_ID) return {};
          const projects = { ...s.projects };
          delete projects[id];
          return {
            accounts: s.accounts.filter((a) => a.id !== id).map((a) => (a.teacherId === id ? { ...a, teacherId: "" } : a)),
            projects,
          };
        }),
      reassignStudent: (studentId, teacherId) => {
        set((s) => ({ accounts: s.accounts.map((a) => (a.id === studentId ? { ...a, teacherId } : a)) }));
        if (teacherId) void moveStudentDocuments({ data: { studentId, teacherId } }).catch(() => undefined);
      },
      setPersonName: (name) => set({ personName: name }),
      selectStudent: (id) => set({ selectedStudent: id, view: "review" }),
      setFeedback: (id, patch) =>
        set((s) => ({
          feedback: {
            ...s.feedback,
            [id]: { ...{ note: "", status: "open" as const }, ...s.feedback[id], ...patch },
          },
        })),
      setTeacherScore: (studentId, criterionId, fraction) =>
        set((s) => ({
          teacherScores: {
            ...s.teacherScores,
            [studentId]: { ...s.teacherScores[studentId], [criterionId]: fraction },
          },
        })),
      setJury: (studentId, teacherIds) =>
        set((s) => ({ jury: { ...(s.jury ?? {}), [studentId]: teacherIds.slice(0, 5) } })),
      setJuryScore: (studentId, teacherId, criterionId, fraction) =>
        set((s) => ({
          juryScores: {
            ...s.juryScores,
            [studentId]: {
              ...s.juryScores[studentId],
              [teacherId]: { ...s.juryScores[studentId]?.[teacherId], [criterionId]: fraction },
            },
          },
        })),
      setSteamDates: (schoolId, patch) =>
        set((s) => ({
          schools: s.schools.map((school) => (school.id === schoolId ? { ...school, ...patch } : school)),
        })),
      nominateToRgjk: (studentId) => {
        const s = useStore.getState();
        const me = s.accounts.find((a) => a.id === s.session);
        const student = s.accounts.find((a) => a.id === studentId);
        const project = s.projects[studentId];
        if (!me || me.role !== "methodist" || !student || student.schoolId !== me.schoolId) return "Бұл мектептің оқушысы емес";
        if (!project || project.profile.contest !== "steam") return "Тек мектепішілік STEAM жобасы ұсынылады";
        if (project.profile.age !== "9-11") return "РҒЖК-ге 9–11 сынып өтеді";
        const gate = steamGate(project.profile, project.uploads);
        if (!gate.ok) return `Қақпа жабық: ${gate.missing.join(", ")}`;
        set({
          projects: {
            ...s.projects,
            [studentId]: { ...project, profile: { ...project.profile, contest: "rgjk", team: false } },
          },
        });
        return "";
      },
      setStaffRole: (id, role) => {
        const s = useStore.getState();
        const me = s.accounts.find((a) => a.id === s.session);
        const target = s.accounts.find((a) => a.id === id);
        if (!me || me.role !== "methodist" || !target || target.schoolId !== me.schoolId) return "Бұл мектептің адамы емес";
        if (target.role !== "teacher" && target.role !== "jury") return "Тек мұғалім мен комиссия ауысады";
        set({ accounts: s.accounts.map((a) => (a.id === id ? { ...a, role } : a)) });
        return "";
      },
      createJury: (name, login, pass) => {
        const s = useStore.getState();
        const me = s.accounts.find((a) => a.id === s.session);
        if (!me || me.role !== "methodist" || !me.schoolId) return "Әдіскер ғана комиссия ашады";
        const key = login.trim().toLowerCase();
        if (name.trim().length < 2 || key.length < 3 || pass.length < 4) return "Аты, логин және кемінде 4 таңбалы пароль керек";
        if (s.accounts.some((a) => a.login.toLowerCase() === key)) return "Бұл логин бос емес";
        const account: Account = {
          id: crypto.randomUUID(),
          role: "jury",
          name: name.trim(),
          login: login.trim(),
          email: "",
          pass: hashPass(pass),
          plain: pass,
          stamp: Date.now(),
          schoolId: me.schoolId,
          teacherId: "",
        };
        set({ accounts: [...s.accounts, account] });
        return "";
      },
      importJuryFile: (raw) => {
        const s = useStore.getState();
        const me = s.accounts.find((a) => a.id === s.session);
        if (!me || me.role !== "methodist") return "Файлды әдіскер қосады";
        let data: { v?: number; teacherId?: string; scores?: Record<string, Record<string, number>> };
        try {
          data = JSON.parse(raw);
        } catch {
          return "Файл оқылмады";
        }
        if (data.v !== 1 || !data.teacherId || !data.scores || typeof data.scores !== "object") return "Файл пішімі қате";
        const teacher = s.accounts.find((a) => a.id === data.teacherId && a.schoolId === me.schoolId && (a.role === "jury" || a.role === "teacher"));
        if (!teacher) return "Бұл комиссия мүшесі осы браузердегі мектепте жоқ";
        const jury = { ...(s.jury ?? {}) };
        const juryScores = { ...(s.juryScores ?? {}) };
        for (const [studentId, sheet] of Object.entries(data.scores)) {
          const student = s.accounts.find((a) => a.id === studentId && a.schoolId === me.schoolId && a.role === "student");
          if (!student || !sheet || typeof sheet !== "object") continue;
          const cur = jury[studentId] ?? [];
          if (!cur.includes(teacher.id) && cur.length < 5) jury[studentId] = [...cur, teacher.id];
          juryScores[studentId] = { ...juryScores[studentId], [teacher.id]: sheet };
        }
        set({ jury, juryScores });
        return "";
      },
      setContest: (contest) =>
        set((s) => {
          const zerdeLike = contest === "zerde" || contest === "steam";
          const rgjkKind = ["scientific", "applied", "theoretical"].includes(s.profile.kind);
          const zerdeKind = ["research", "engineering", "digital", "social", "creative", "theoretical"].includes(s.profile.kind);
          const placed = placeSection(contest, s.profile.section, s.profile.direction);
          const age = contest === "rgjk"
            ? "9-11"
            : contest === "steam"
                ? s.profile.age === "2-4" ? "5-8" : s.profile.age
                : s.profile.age === "9-11" ? "5-8" : s.profile.age;
          return {
            profile: {
              ...s.profile,
              contest,
              section: placed.section,
              direction: placed.direction,
              age,
              kind: zerdeLike ? (zerdeKind ? s.profile.kind : "research") : rgjkKind ? s.profile.kind : "scientific",
              team: contest === "rgjk" ? false : s.profile.team,
            },
          };
        }),
      setAge: (age) => set((s) => ({ profile: { ...s.profile, age } })),
      setKind: (kind) => set((s) => ({ profile: { ...s.profile, kind } })),
      patchProfile: (patch) => set((s) => ({ profile: { ...s.profile, ...patch } })),
      setStepField: (step, key, value) =>
        set((s) => {
          const stepFields = { ...s.stepFields, [step]: { ...s.stepFields[step], [key]: value } };
          if (s.profile.contest !== "steam") return { stepFields };
          const profile = { ...s.profile };
          if (step === "need" && key === "audience") profile.steamAudience = value;
          if (step === "tracks" && key === "art") profile.steamArt = value;
          if (step === "roles" && key === "roles") profile.steamRoles = value;
          if (step === "test" && key === "result") profile.steamTest = value;
          if (step === "redo" && key === "change") profile.steamImprove = value;
          return { stepFields, profile };
        }),
      toggleStep: (step) =>
        set((s) => {
          if (step === "show" && s.profile.contest === "steam" && !s.stepDone.show) {
            const gate = steamGate(s.profile, s.uploads);
            if (!gate.ok) return s;
          }
          return { stepDone: { ...s.stepDone, [step]: !s.stepDone[step] } };
        }),
      setScore: (id, fraction) => set((s) => ({ scores: { ...s.scores, [id]: fraction } })),
      addDiary: (entry) =>
        set((s) => ({
          diary: [{ ...entry, id: crypto.randomUUID() }, ...s.diary],
        })),
      removeDiary: (id) => set((s) => ({ diary: s.diary.filter((e) => e.id !== id) })),
      setStand: (patch) => set((s) => ({ stand: { ...s.stand, ...patch } })),
      addStandItem: (item) =>
        set((s) => ({
          stand: { ...s.stand, items: [...(s.stand.items ?? []), { ...item, caption: item.caption ?? "", id: crypto.randomUUID() }] },
        })),
      moveStandItem: (id, x, y) =>
        set((s) => ({
          stand: {
            ...s.stand,
            items: (s.stand.items ?? []).map((it) => (it.id === id ? { ...it, x, y } : it)),
          },
        })),
      resizeStandItem: (id, w) =>
        set((s) => ({
          stand: {
            ...s.stand,
            items: (s.stand.items ?? []).map((it) => (it.id === id ? { ...it, w } : it)),
          },
        })),
      removeStandItem: (id) =>
        set((s) => ({
          stand: { ...s.stand, items: (s.stand.items ?? []).filter((it) => it.id !== id) },
        })),
      addFigure: () =>
        set((s) => ({
          stand: {
            ...s.stand,
            figures: [...s.stand.figures, { id: crypto.randomUUID(), caption: "" }],
          },
        })),
      setFigure: (id, caption) =>
        set((s) => ({
          stand: {
            ...s.stand,
            figures: s.stand.figures.map((f) => (f.id === id ? { ...f, caption } : f)),
          },
        })),
      removeFigure: (id) =>
        set((s) => ({
          stand: { ...s.stand, figures: s.stand.figures.filter((f) => f.id !== id) },
        })),
      setAi: (patch) => set((s) => ({ ai: { ...s.ai, ...patch } })),
      toggleCheck: (id) => set((s) => ({ checks: { ...s.checks, [id]: !s.checks[id] } })),
      setLiterature: (literature) => set({ literature }),
      setExtra: (key, value) => set({ [key]: value }),
      setUpload: (doc) => {
        set((s) => ({ uploads: { ...s.uploads, [doc.id]: doc } }));
        queueDocSave(doc);
      },
      removeUpload: (id) => {
        const studentId = useStore.getState().session;
        const role = useStore.getState().role;
        set((s) => {
          const uploads = { ...s.uploads };
          delete uploads[id];
          return { uploads };
        });
        if (role === "student" && studentId && isStoredDoc(id)) {
          void deleteDocument({ data: { studentId, docId: id } }).catch(() => undefined);
        }
      },
      addSource: (title, kind) =>
        set((s) => ({ sources: [...s.sources, { id: crypto.randomUUID(), title, kind }] })),
      setSource: (id, patch) =>
        set((s) => ({ sources: s.sources.map((src) => (src.id === id ? { ...src, ...patch } : src)) })),
      removeSource: (id) => set((s) => ({ sources: s.sources.filter((src) => src.id !== id) })),
      setDefenseScript: (patch) => set((s) => ({ defenseScript: { ...s.defenseScript, ...patch } })),
      setContribution: (which, value) =>
        set(which === 1 ? { contribution1: value } : { contribution2: value }),
      setDefenseMins: (defenseMins) => set({ defenseMins }),
      markRehearsed: () => set({ rehearsed: true }),
      setQuiz: (quiz) => set({ quiz }),
      applyIdea: (title, problem, question) =>
        set((s) => ({
          profile: { ...s.profile, title },
          stepFields: {
            ...s.stepFields,
            idea: { ...s.stepFields.idea, problem, question },
          },
          view: "idea",
        })),
    }),
    { name: "zerde-joly", storage: createJSONStorage(() => sealedStorage), skipHydration: true, onRehydrateStorage: () => () => {
      const s = useStore.getState();
      s.ensureAdmin();
      if (!s.jury || !s.juryScores) useStore.setState({ jury: s.jury ?? {}, juryScores: s.juryScores ?? {} });
      if (s.profile.contest === "schoolZerde") useStore.setState({ profile: { ...useStore.getState().profile, contest: "zerde" } });
    } },
  ),
);

export function streakFrom(dates: string[]) {
  const set = new Set(dates);
  const today = todayISO();
  const y = shiftISO(today, -1);
  let cursor = set.has(today) ? today : set.has(y) ? y : "";
  if (!cursor) return 0;
  let count = 0;
  while (set.has(cursor)) {
    count += 1;
    cursor = shiftISO(cursor, -1);
  }
  return count;
}

export function pointsOf(max: number, fraction: number | undefined) {
  return max * (fraction ?? 0);
}

const PEOPLE_KEY = "cc-people";

function readPeople(): MemoryBlob | null {
  try {
    const raw = localStorage.getItem(PEOPLE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as MemoryBlob;
    return data && typeof data === "object" ? data : null;
  } catch {
    return null;
  }
}

function writePeople(accounts: Account[], schools: School[]) {
  try {
    localStorage.setItem(PEOPLE_KEY, JSON.stringify({ accounts, schools }));
  } catch {
    /* браузер толы болса, сервердегі көшірме қалады */
  }
}

function snapshot(s: State): MemoryBlob {
  return {
    v: 1,
    savedAt: Date.now(),
    role: s.role,
    personName: s.personName,
    session: s.session,
    accounts: s.accounts,
    schools: s.schools,
    projects: s.projects,
    selectedStudent: s.selectedStudent,
    feedback: s.feedback,
    teacherScores: s.teacherScores,
    jury: s.jury,
    juryScores: s.juryScores,
    view: s.view,
    profile: s.profile,
    stepFields: s.stepFields,
    stepDone: s.stepDone,
    scores: s.scores,
    diary: s.diary,
    contribution1: s.contribution1,
    contribution2: s.contribution2,
    stand: s.stand,
    ai: s.ai,
    checks: s.checks,
    literature: s.literature,
    consumer: s.consumer,
    analogs: s.analogs,
    requirements: s.requirements,
    uploads: s.uploads,
    sources: s.sources,
    defenseScript: s.defenseScript,
    defenseMins: s.defenseMins,
    rehearsed: s.rehearsed,
    quiz: s.quiz,
  };
}

function slim(blob: MemoryBlob): MemoryBlob {
  const projects: Record<string, unknown> = {};
  for (const [id, project] of Object.entries(blob.projects ?? {})) {
    const copy = { ...(project as Record<string, unknown>) };
    copy.uploads = {};
    projects[id] = copy;
  }
  return { ...blob, uploads: {}, projects, stand: { ...(blob.stand as object), items: [] } };
}

let pushing = false;
let pushAgain = false;
let pushTimer = 0;

async function pushMemory() {
  if (!persistOpen) return;
  if (pushing) {
    pushAgain = true;
    return;
  }
  pushing = true;
  const data = snapshot(useStore.getState());
  try {
    await saveMemory({ data: JSON.stringify(data) });
  } catch {
    try {
      await saveMemory({ data: JSON.stringify(slim(data)) });
    } catch {
      /* келесі өзгерісте қайта жазады */
    }
  } finally {
    pushing = false;
    if (pushAgain) {
      pushAgain = false;
      pushTimer = window.setTimeout(() => void pushMemory(), 400);
    }
  }
}

function schedulePush() {
  if (!persistOpen) return;
  window.clearTimeout(pushTimer);
  pushTimer = window.setTimeout(() => void pushMemory(), 400);
}

let resolveMemory: () => void = () => {};
export const whenMemoryReady: Promise<void> = new Promise((resolve) => {
  resolveMemory = resolve;
});
let resolveAccounts: () => void = () => {};
export const whenAccountsReady: Promise<void> = new Promise((resolve) => {
  resolveAccounts = resolve;
});

function applyMemory(blob: MemoryBlob) {
  const s = useStore.getState();
  useStore.setState({
    accounts: Array.isArray(blob.accounts) ? (blob.accounts as Account[]) : s.accounts,
    schools: Array.isArray(blob.schools) ? (blob.schools as School[]) : s.schools,
    projects: (blob.projects as State["projects"]) ?? s.projects,
    feedback: (blob.feedback as State["feedback"]) ?? s.feedback,
    teacherScores: (blob.teacherScores as State["teacherScores"]) ?? s.teacherScores,
    jury: (blob.jury as State["jury"]) ?? s.jury,
    juryScores: (blob.juryScores as State["juryScores"]) ?? s.juryScores,
    role: (blob.role as Role | null) ?? s.role,
    personName: typeof blob.personName === "string" ? blob.personName : s.personName,
    session: typeof blob.session === "string" ? blob.session : s.session,
    selectedStudent: typeof blob.selectedStudent === "string" ? blob.selectedStudent : s.selectedStudent,
    view: (blob.view as ViewId) ?? s.view,
    profile: (blob.profile as Profile) ?? s.profile,
    stepFields: (blob.stepFields as State["stepFields"]) ?? s.stepFields,
    stepDone: (blob.stepDone as State["stepDone"]) ?? s.stepDone,
    scores: (blob.scores as State["scores"]) ?? s.scores,
    diary: Array.isArray(blob.diary) ? (blob.diary as DiaryEntry[]) : s.diary,
    contribution1: typeof blob.contribution1 === "string" ? blob.contribution1 : s.contribution1,
    contribution2: typeof blob.contribution2 === "string" ? blob.contribution2 : s.contribution2,
    stand: (blob.stand as Stand) ?? s.stand,
    ai: (blob.ai as AiDecl) ?? s.ai,
    checks: (blob.checks as State["checks"]) ?? s.checks,
    literature: (blob.literature as State["literature"]) ?? s.literature,
    consumer: typeof blob.consumer === "string" ? blob.consumer : s.consumer,
    analogs: typeof blob.analogs === "string" ? blob.analogs : s.analogs,
    requirements: typeof blob.requirements === "string" ? blob.requirements : s.requirements,
    uploads: (blob.uploads as State["uploads"]) ?? s.uploads,
    sources: Array.isArray(blob.sources) ? (blob.sources as SourceItem[]) : s.sources,
    defenseScript: (blob.defenseScript as DefenseScript) ?? s.defenseScript,
    defenseMins: blob.defenseMins === 5 || blob.defenseMins === 7 ? blob.defenseMins : s.defenseMins,
    rehearsed: typeof blob.rehearsed === "boolean" ? blob.rehearsed : s.rehearsed,
    quiz: (blob.quiz as QuizResult | null) ?? s.quiz,
  });
}

async function bootMemory() {
  resolveMemory();
  try {
    if (!useStore.persist.hasHydrated()) await useStore.persist.rehydrate();
    const people = readPeople();
    const local = useStore.getState();
    const localMerged = mergeMemory(people, snapshot(local)) ?? snapshot(local);
    persistOpen = true;
    applyMemory(localMerged);
    useStore.getState().ensureAdmin();
    writePeople(useStore.getState().accounts, useStore.getState().schools);
    resolveAccounts();
    const remoteRaw = await Promise.race([
      loadMemory().catch(() => "null"),
      new Promise<string>((resolve) => setTimeout(() => resolve("null"), 2500)),
    ]);
    let remote: MemoryBlob | null = null;
    try {
      if (remoteRaw && remoteRaw !== "null") remote = JSON.parse(remoteRaw) as MemoryBlob;
    } catch {
      remote = null;
    }
    if (remote) {
      const live = useStore.getState();
      const merged = mergeMemory(remote, snapshot(live)) ?? snapshot(live);
      merged.session = live.session;
      merged.role = live.role;
      merged.personName = live.personName;
      merged.view = live.view;
      merged.selectedStudent = live.selectedStudent;
      if (live.session) {
        merged.profile = live.profile;
        merged.stepFields = live.stepFields;
        merged.stepDone = live.stepDone;
        merged.scores = live.scores;
        merged.diary = live.diary;
        merged.uploads = live.uploads;
        merged.sources = live.sources;
        merged.stand = live.stand;
        merged.ai = live.ai;
        merged.defenseScript = live.defenseScript;
        merged.quiz = live.quiz;
        merged.contribution1 = live.contribution1;
        merged.contribution2 = live.contribution2;
      }
      applyMemory(merged);
      useStore.getState().ensureAdmin();
      writePeople(useStore.getState().accounts, useStore.getState().schools);
    }
    void pushMemory();
    void pullDocuments();
  } finally {
    persistOpen = true;
    resolveMemory();
    resolveAccounts();
  }
}

function isStoredDoc(id: string) {
  return !id.startsWith("step:") && !id.startsWith("format:fig:");
}

function queueDocSave(doc: UploadedDoc) {
  const s = useStore.getState();
  if (s.role !== "student" || !s.session || !isStoredDoc(doc.id)) return;
  const teacherId = s.accounts.find((a) => a.id === s.session)?.teacherId ?? "";
  if (!teacherId) return;
  void saveDocument({
    data: {
      studentId: s.session,
      docId: doc.id,
      teacherId,
      name: doc.name,
      size: doc.size,
      dataUrl: doc.dataUrl,
      uploadedAt: doc.uploadedAt,
    },
  }).catch(() => undefined);
}

function applyDocRows(rows: { studentId: string; docId: string; teacherId: string; name: string; size: number; dataUrl: string; uploadedAt: string }[]) {
  if (!rows.length) return;
  const s = useStore.getState();
  const projects = { ...s.projects };
  let uploads = s.uploads;
  let uploadsChanged = false;
  for (const row of rows) {
    const student = s.accounts.find((a) => a.id === row.studentId);
    if (s.role === "teacher" && (student?.teacherId !== s.session || row.teacherId !== s.session)) continue;
    if (s.role === "student" && row.studentId !== s.session) continue;
    const file: UploadedDoc = { id: row.docId, name: row.name, size: row.size, dataUrl: row.dataUrl, uploadedAt: row.uploadedAt };
    const current = projects[row.studentId];
    const base = current ?? {
      profile: emptyProfile,
      stepFields: {},
      stepDone: {},
      diary: [],
      uploads: {},
      ai: { used: "" as const, tools: "", version: "", stage: "", purpose: "", queries: "", where: "", verify: "", share: "", pagesMarked: false },
      stand: emptyStand,
      sources: [],
      defenseScript: { intro: "", method: "", result: "", end: "" },
      quiz: null,
    };
    projects[row.studentId] = { ...base, uploads: { ...base.uploads, [file.id]: file } };
    if (s.role === "student") {
      if (!uploadsChanged) uploads = { ...s.uploads };
      uploads = { ...uploads, [file.id]: file };
      uploadsChanged = true;
    }
  }
  useStore.setState(uploadsChanged ? { projects, uploads } : { projects });
}

export async function pullDocuments() {
  const s = useStore.getState();
  if (!s.session || (s.role !== "teacher" && s.role !== "student")) return;
  try {
    const rows = await loadDocuments({ data: { who: s.role, id: s.session } });
    applyDocRows(rows);
  } catch {
    /* база ашылмаса, жергілікті көшірме қалады */
  }
  if (useStore.getState().role === "student") {
    for (const doc of Object.values(useStore.getState().uploads)) queueDocSave(doc);
  }
}

if (typeof window !== "undefined") {
  const g = globalThis as typeof globalThis & { __ccMemoryBoot?: boolean };
  useStore.subscribe((state, prev) => {
    writePeople(state.accounts, state.schools);
    if (state.accounts !== prev.accounts || state.schools !== prev.schools) void pushMemory();
    else schedulePush();
    if (state.session !== prev.session) void pullDocuments();
  });
  window.addEventListener("pagehide", () => {
    void pushMemory();
  });
  if (!g.__ccMemoryBoot) {
    g.__ccMemoryBoot = true;
    void bootMemory();
  } else {
    persistOpen = true;
    resolveMemory();
    resolveAccounts();
  }
} else {
  resolveMemory();
  resolveAccounts();
}
