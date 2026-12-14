// @ts-nocheck
"use client";

import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import {
  BookOpen,
  ClipboardCheck,
  Download,
  FileStack,
  Flame,
  FolderOpen,
  GraduationCap,
  House,
  ImagePlus,
  KeyRound,
  Lightbulb,
  ListChecks,
  Ruler,
  LogOut,
  MessageCircle,
  Presentation,
  School,
  Trash2,
  TriangleAlert,
  Users,
} from "lucide-react";
import {
  DEADLINES,
  ETHICS,
  IDEAS,
  QUESTIONS,
  RGJK_KINDS,
  ZERDE_SECTIONS,
  RGJK_SECTIONS,
  SECTIONS,
  stepsFor,
  STRUCTURE,
  ZERDE,
  ZERDE_KINDS,
  ZERDE_POINTS,
  documentsFor,
  fmt,
  kindLabel,
  contestFamily,
  contestLabel,
  directionsFor,
  placeSection,
  rgjkIndicators,
  todayISO,
  STEAM_TRACKS,
  STEAM_POINTS,
  rubricFor,
  steamGate,
  stageIso,
  stepFit,
  type Kind,
  type ViewId,
} from "@/lib/model";
import { pointsOf, streakFrom, useStore, type Role } from "@/lib/store";
import { workToWord, theorySourcesWord, formatPaper } from "@/lib/word";
import { askCoach, askFormat } from "@/lib/coach";
import { RgjkQuiz } from "@/components/rgjk-quiz";
import { PAPER_STANDARD, formatCheck, inspectWord } from "@/lib/format";
import { EmailBanner, Report, Risks, RoleGate, SchoolHome, SchoolManage, StudentReview, TeacherHome, AdminDirectory, AdminWork } from "@/components/roles";

var NAV = [
	{
		id: "home",
		label: "Басты",
		icon: House
	},
	{
		id: "score",
		label: "Баға",
		icon: ClipboardCheck
	},
	{
		id: "project",
		label: "Жоба",
		icon: FolderOpen
	},
	{
		id: "steps",
		label: "Алгоритм",
		icon: ListChecks
	},
	{
		id: "idea",
		label: "Идея",
		icon: Lightbulb
	},
	{
		id: "diary",
		label: "Күнделік",
		icon: BookOpen
	},
	{
		id: "stand",
		label: "Стенд",
		icon: Presentation
	},
	{
		id: "defense",
		label: "Қорғау",
		icon: MessageCircle
	},
	{
		id: "docs",
		label: "Құжаттар",
		icon: FileStack
	},
	{
		id: "format",
		label: "Рәсімдеу",
		icon: Ruler
	},
	{
		id: "quiz",
		label: "2-кезең",
		icon: GraduationCap
	}
];
var TEACHER_NAV = [
	{
		id: "class",
		label: "Сынып",
		icon: Users
	},
	{
		id: "review",
		label: "Пікір",
		icon: ClipboardCheck
	},
	{
		id: "score",
		label: "Бағалау",
		icon: ClipboardCheck
	},
	{
		id: "risks",
		label: "Тәуекел",
		icon: TriangleAlert
	}
];
var METHODIST_NAV = [
	{
		id: "school",
		label: "Мектеп",
		icon: School
	},
	{
		id: "manage",
		label: "Басқару",
		icon: Users
	},
	{
		id: "risks",
		label: "Тәуекел",
		icon: TriangleAlert
	},
	{
		id: "report",
		label: "Есеп",
		icon: ClipboardCheck
	}
];
var ADMIN_NAV = [{
	id: "directory",
	label: "Логиндер",
	icon: KeyRound
}, {
	id: "work",
	label: "Жұмыстар",
	icon: FolderOpen
}];
function navFor(role) {
	if (role === "teacher" || role === "jury") return TEACHER_NAV;
	if (role === "methodist") return METHODIST_NAV;
	if (role === "admin") return ADMIN_NAV;
	return NAV;
}
var ROLE_LABEL = {
	student: "Оқушы",
	teacher: "Мұғалім",
	methodist: "Әдіскер",
	jury: "Комиссия",
	admin: "Администратор"
};
function Platform() {
	const view = useStore((s) => s.view);
	const setView = useStore((s) => s.setView);
	const role = useStore((s) => s.role);
	const profile = useStore((s) => s.profile);
	useEffect(() => {
		(async () => {
			if (!useStore.persist.hasHydrated()) await useStore.persist.rehydrate();
			useStore.getState().ensureAdmin();
		})();
	}, []);
	useEffect(() => {
		const timer = window.setInterval(() => useStore.getState().saveProject(), 4e3);
		return () => window.clearInterval(timer);
	}, []);
	useEffect(() => {
		if ((role === "teacher" || role === "jury") && view === "docs") setView("class");
		if (role === "methodist" && view === "docs") setView("school");
		if (profile.contest === "steam" && view === "format") setView("home");
	}, [role, view, setView, profile.contest]);
	if (!role) return /* @__PURE__ */ jsx(RoleGate, {});
	const nav = navFor(role).filter((item) => profile.contest !== "steam" || (item.id !== "stand" && item.id !== "format"));
	return /* @__PURE__ */ jsxs("div", {
		className: "min-h-screen",
		children: [/* @__PURE__ */ jsx(Header, {}), /* @__PURE__ */ jsxs("div", {
			className: "mx-auto flex max-w-6xl gap-6 px-4 pb-16 pt-4",
			children: [/* @__PURE__ */ jsx("aside", {
				className: "sticky top-4 hidden h-fit w-52 shrink-0 md:block",
				children: /* @__PURE__ */ jsx("nav", {
					className: "flex flex-col gap-1",
					children: nav.map((item) => /* @__PURE__ */ jsx(NavButton, {
						item,
						active: view === item.id,
						onClick: () => setView(item.id)
					}, item.id))
				})
			}), /* @__PURE__ */ jsxs("main", {
				className: "min-w-0 flex-1",
				children: [
					role !== "admin" && /* @__PURE__ */ jsx(EmailBanner, {}),
					/* @__PURE__ */ jsx("div", {
						className: "mb-4 flex gap-2 overflow-x-auto md:hidden",
						children: nav.map((item) => /* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: () => setView(item.id),
							className: `h-11 shrink-0 rounded-full px-4 text-sm font-semibold ${view === item.id ? "bg-primary text-on" : "bg-surface text-ink border border-line"}`,
							children: item.label
						}, item.id))
					}),
					role === "student" && /* @__PURE__ */ jsxs(Fragment, { children: [
						view === "home" && /* @__PURE__ */ jsx(Home, {}),
						view === "score" && /* @__PURE__ */ jsx(StudentGrade, {}),
						view === "project" && /* @__PURE__ */ jsx(Project, {}),
						view === "steps" && /* @__PURE__ */ jsx(Steps, {}),
						view === "idea" && /* @__PURE__ */ jsx(Idea, {}),
						view === "diary" && /* @__PURE__ */ jsx(Diary, {}),
						view === "stand" && /* @__PURE__ */ jsx(Stand, {}),
						view === "defense" && /* @__PURE__ */ jsx(Defense, {}),
						view === "docs" && /* @__PURE__ */ jsx(Docs, {}),
						view === "format" && /* @__PURE__ */ jsx(FormatDesk, {}),
						view === "quiz" && /* @__PURE__ */ jsx(RgjkQuiz, {})
					] }),
					(role === "teacher" || role === "jury") && /* @__PURE__ */ jsxs(Fragment, { children: [
						(view === "home" || view === "class") && /* @__PURE__ */ jsx(TeacherHome, {}),
						view === "review" && /* @__PURE__ */ jsx(StudentReview, {}),
						view === "score" && /* @__PURE__ */ jsx(TeacherScore, {}),
						view === "risks" && /* @__PURE__ */ jsx(Risks, {})
					] }),
					role === "methodist" && /* @__PURE__ */ jsxs(Fragment, { children: [
						(view === "home" || view === "school") && /* @__PURE__ */ jsx(SchoolHome, {}),
						view === "manage" && /* @__PURE__ */ jsx(SchoolManage, {}),
						view === "risks" && /* @__PURE__ */ jsx(Risks, {}),
						view === "report" && /* @__PURE__ */ jsx(Report, {})
					] }),
					role === "admin" && /* @__PURE__ */ jsxs(Fragment, { children: [(view === "home" || view === "directory") && /* @__PURE__ */ jsx(AdminDirectory, {}), view === "work" && /* @__PURE__ */ jsx(AdminWork, {})] })
				]
			})]
		})]
	});
}
function NavButton({ item, active, onClick }) {
	const Icon = item.icon;
	return /* @__PURE__ */ jsxs("button", {
		type: "button",
		onClick,
		className: `flex h-11 items-center gap-2 rounded-xl px-3 text-left text-sm font-semibold ${active ? "bg-primary text-on" : "text-ink hover:bg-soft"}`,
		children: [/* @__PURE__ */ jsx(Icon, {
			size: 18,
			strokeWidth: 1.75
		}), item.label]
	});
}
function Header() {
	const diary = useStore((s) => s.diary);
	const role = useStore((s) => s.role);
	const personName = useStore((s) => s.personName);
	const clearRole = useStore((s) => s.clearRole);
	const streak = streakFrom(diary.filter((d) => d.action.trim()).map((d) => d.date));
	const platform = usePlatformTotal();
	return /* @__PURE__ */ jsx("header", {
		className: "border-b border-line bg-[linear-gradient(135deg,#1d4ed8,#0ea5e9)] text-on",
		children: /* @__PURE__ */ jsxs("div", {
			className: "mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-6",
			children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
				className: "font-[Manrope,sans-serif] text-2xl font-extrabold",
				children: "Comfortable Classroom"
			}), /* @__PURE__ */ jsxs("p", {
				className: "mt-1 text-sm text-on/90",
				children: [role ? ROLE_LABEL[role] : "Кіру", personName ? ` · ${personName}` : ""]
			})] }), /* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-2",
				children: [
					role === "student" && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Pill, {
						label: "Серия",
						value: String(streak),
						icon: /* @__PURE__ */ jsx(Flame, { size: 16 })
					}), /* @__PURE__ */ jsx(Pill, {
						label: "Платформа",
						value: fmt(platform)
					})] }),
					role === "jury" && /* @__PURE__ */ jsx(Pill, {
						label: "Комиссия",
						value: personName ? personName.split(" ")[0] : "—",
						icon: null
					}),
					role === "teacher" && /* @__PURE__ */ jsx(Pill, {
						label: "Рөл",
						value: "Сынып",
						icon: /* @__PURE__ */ jsx(GraduationCap, { size: 16 })
					}),
					role === "methodist" && /* @__PURE__ */ jsx(Pill, {
						label: "Рөл",
						value: "Мектеп",
						icon: /* @__PURE__ */ jsx(School, { size: 16 })
					}),
					role === "admin" && /* @__PURE__ */ jsx(Pill, {
						label: "Рөл",
						value: "Барлығы",
						icon: /* @__PURE__ */ jsx(KeyRound, { size: 16 })
					}),
					/* @__PURE__ */ jsxs("button", {
						type: "button",
						onClick: clearRole,
						className: "flex h-11 items-center gap-1 rounded-xl bg-on/10 px-3 text-sm font-semibold",
						children: [/* @__PURE__ */ jsx(LogOut, { size: 16 }), "Шығу"]
					})
				]
			})]
		})
	});
}
function Pill({ label, value, icon }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "min-w-20 rounded-xl bg-on/10 px-3 py-2 text-center",
		children: [/* @__PURE__ */ jsx("div", {
			className: "text-xs text-on/80",
			children: label
		}), /* @__PURE__ */ jsxs("div", {
			className: "flex items-center justify-center gap-1 text-xl font-extrabold tabular-nums",
			children: [icon, value]
		})]
	});
}
function usePlatformTotal() {
	const profile = useStore((s) => s.profile);
	const stepFields = useStore((s) => s.stepFields);
	const stepDone = useStore((s) => s.stepDone);
	const diary = useStore((s) => s.diary);
	const ai = useStore((s) => s.ai);
	const checks = useStore((s) => s.checks);
	const stand = useStore((s) => s.stand);
	const rehearsed = useStore((s) => s.rehearsed);
	return useMemo(() => {
		const has = (step, key, n = 8) => (stepFields[step]?.[key] ?? "").trim().length >= n;
		const ethics = Object.keys(checks).filter((k) => k.startsWith("eth:") && checks[k]).length;
		const docs = Object.keys(checks).filter((k) => k.startsWith("doc:") && checks[k]).length;
		const level = (ok, half) => ok ? 1 : half ? .5 : 0;
		if (profile.contest === "steam") {
			const filled = (value, n = 8) => (value || "").trim().length >= n;
			const map = {
				s1: (profile.steamTracks ?? []).length >= 2 ? 1 : (profile.steamTracks ?? []).length === 1 ? .5 : 0,
				s2: filled(profile.steamArt) && (profile.steamTracks ?? []).includes("art") ? 1 : filled(profile.steamArt, 3) ? .5 : 0,
				s3: filled(profile.steamTest) ? 1 : filled(profile.steamTest, 3) ? .5 : 0,
				s4: filled(profile.steamImprove) ? 1 : filled(profile.steamImprove, 3) ? .5 : 0,
				s5: filled(profile.steamAudience, 3) ? 1 : 0,
				s6: filled(profile.steamRoles, 3) ? 1 : 0
			};
			return STEAM_POINTS.reduce((a, row) => a + pointsOf(row.max, map[row.id] ?? 0), 0);
		}
		if (contestFamily(profile.contest) === "rgjk") {
			const map = {
				b1: level(has("idea", "problem", 12), has("idea", "problem", 4)),
				b2: level(has("idea", "why"), has("idea", "why", 3)),
				b3: level(has("idea", "question"), has("idea", "question", 3)),
				m1: level(has("plan", "goal") && has("plan", "tasks"), has("plan", "goal")),
				m2: level(has("plan", "methods"), has("plan", "methods", 3)),
				m3: level(has("plan", "methods", 20), has("plan", "methods")),
				r1: level(has("data", "collected"), has("data", "collected", 3)),
				r2: level(has("data", "check"), has("data", "check", 3)),
				r3: level(has("data", "collected") && has("write", "gap"), has("data", "collected")),
				r4: level(has("write", "gap"), stand.conclusion.trim().length >= 4),
				n1: level(has("idea", "problem") && has("idea", "question"), has("idea", "problem")),
				n2: level(has("data", "collected", 16), has("data", "collected")),
				n3: level(has("idea", "why"), has("idea", "why", 3)),
				n4: level(has("plan", "time"), has("plan", "time", 3)),
				d1: level(rehearsed, has("defense", "script")),
				d2: level(stand.anonymous && stand.results.trim().length >= 4, stand.results.trim().length >= 4),
				d3: level(has("defense", "script", 20), has("defense", "script")),
				d4: level(stepDone.defense === true, has("defense", "script")),
				d5: level(stand.conclusion.trim().length >= 8, stand.conclusion.trim().length >= 3),
				d6: level(diary.length >= 3, diary.length >= 1)
			};
			return rgjkIndicators(profile.kind).reduce((a, i) => a + pointsOf(i.max, map[i.id] ?? 0), 0);
		}
		const map = {
			z1: level(has("idea", "problem") && has("idea", "question") && has("idea", "why"), has("idea", "problem")),
			z2: level(has("plan", "goal") && has("plan", "tasks"), has("plan", "goal")),
			z3: level(has("plan", "methods") && ethics >= 3, has("plan", "methods")),
			z4: level(has("data", "collected", 16), has("data", "collected")),
			z5: level(diary.length >= 3 && !!ai.used && docs >= 4, diary.length >= 1 || !!ai.used),
			z6: level(stand.conclusion.trim().length >= 8, has("write", "gap")),
			z7: level(rehearsed, has("defense", "script")),
			z8: 0
		};
		return ZERDE.filter((z) => !z.personal || !profile.team).reduce((a, z) => a + pointsOf(z.max, map[z.id] ?? 0), 0);
	}, [
		profile,
		stepFields,
		stepDone,
		diary,
		ai,
		checks,
		stand,
		rehearsed
	]);
}
function Card({ title, children }) {
	return /* @__PURE__ */ jsxs("section", {
		className: "mb-4 rounded-2xl border border-line bg-surface p-5",
		children: [title ? /* @__PURE__ */ jsx("h2", {
			className: "mb-3 text-lg font-bold",
			children: title
		}) : null, children]
	});
}
function Field({ label, value, onChange, area, placeholder }) {
	const cls = "mt-1 w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm text-ink outline-none focus:border-primary";
	return /* @__PURE__ */ jsxs("label", {
		className: "mb-3 block text-sm font-semibold",
		children: [label, area ? /* @__PURE__ */ jsx("textarea", {
			className: `${cls} min-h-24`,
			value,
			placeholder,
			onChange: (e) => onChange(e.target.value)
		}) : /* @__PURE__ */ jsx("input", {
			className: cls,
			value,
			placeholder,
			onChange: (e) => onChange(e.target.value)
		})]
	});
}
function Home() {
	const profile = useStore((s) => s.profile);
	const stepDone = useStore((s) => s.stepDone);
	const diary = useStore((s) => s.diary);
	const setView = useStore((s) => s.setView);
	const feedback = useStore((s) => s.feedback);
	const session = useStore((s) => s.session);
	const accounts = useStore((s) => s.accounts);
	const schools = useStore((s) => s.schools);
	const uploads = useStore((s) => s.uploads);
	const teacherScores = useStore((s) => s.teacherScores);
	const jury = useStore((s) => s.jury);
	const juryScores = useStore((s) => s.juryScores);
	const steps = stepsFor(profile.contest);
	const done = steps.filter((s) => stepDone[s.id]).length;
	const pct = Math.round(done / steps.length * 100);
	const today = todayISO();
	const wrote = diary.some((d) => d.date === today && d.action.trim());
	const total = usePlatformTotal();
	const note = feedback[session];
	const me = accounts.find((a) => a.id === session);
	const school = schools.find((s) => s.id === me?.schoolId);
	const teacher = accounts.find((a) => a.id === me?.teacherId);
	const docs = documentsFor(profile);
	const missing = docs.filter((d) => !uploads[d.id]);
	const mark = markFor(profile, session, teacherScores, jury, juryScores);
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsxs(Card, { children: [
			/* @__PURE__ */ jsxs("p", {
				className: "text-sm text-muted",
				children: [
					contestLabel(profile.contest),
					" · ",
					profile.age,
					" сынып · ",
					kindLabel(profile.kind)
				]
			}),
			/* @__PURE__ */ jsx("h2", {
				className: "mt-1 text-2xl font-extrabold",
				children: profile.title.trim() || "Жоба әлі аталмаған"
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-1 text-sm text-muted",
				children: profile.section
			}),
			/* @__PURE__ */ jsxs("p", {
				className: "mt-1 text-sm text-muted",
				children: [
					school?.name,
					" · мұғалім: ",
					teacher?.name || "таңдалмаған"
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-4",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "mb-1 flex justify-between text-sm font-semibold",
					children: [/* @__PURE__ */ jsx("span", { children: "Қадамдар" }), /* @__PURE__ */ jsxs("span", {
						className: "tabular-nums",
						children: [
							done,
							"/",
							steps.length
						]
					})]
				}), /* @__PURE__ */ jsx("div", {
					className: "h-2 overflow-hidden rounded-full bg-soft",
					children: /* @__PURE__ */ jsx("div", {
						className: "h-full bg-primary",
						style: { width: `${pct}%` }
					})
				})]
			})
		] }),
		/* @__PURE__ */ jsxs(Card, {
			title: "Мұғалім бағалауы",
			children: [
				/* @__PURE__ */ jsx("p", {
					className: "mb-3 text-sm text-muted",
					children: "Бұл балды мұғалім қояды. Платформаның автобағасы бөлек."
				}),
				mark.graded ? /* @__PURE__ */ jsxs("p", {
					className: "text-4xl font-extrabold tabular-nums text-primary",
					children: [
						fmt(mark.total),
						" ",
						/* @__PURE__ */ jsx("span", {
							className: "text-base font-semibold text-muted",
							children: "/ 100"
						})
					]
				}) : /* @__PURE__ */ jsx("p", {
					className: "rounded-xl bg-soft px-4 py-3 text-sm",
					children: "Мұғалім әлі бағаламады. Баға қойылған соң осында және «Баға» бетінде көрінеді."
				}),
				note?.note ? /* @__PURE__ */ jsxs("p", {
					className: "mt-3 text-sm",
					children: [note.status === "ok" ? "Мақұлданды. " : note.status === "revise" ? "Қайта қарау. " : "", note.note]
				}) : /* @__PURE__ */ jsx("p", {
					className: "mt-3 text-sm text-muted",
					children: "Жазбаша пікір жоқ."
				}),
				/* @__PURE__ */ jsx("button", {
					type: "button",
					className: "mt-3 h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-on",
					onClick: () => setView("score"),
					children: "Толық баға"
				})
			]
		}),
		/* @__PURE__ */ jsxs("div", {
			className: "mb-4 grid gap-3 sm:grid-cols-3",
			children: [
				/* @__PURE__ */ jsx(Stat, {
					k: "Мұғалім",
					v: mark.graded ? `${fmt(mark.total)} / 100` : "әлі жоқ"
				}),
				/* @__PURE__ */ jsx(Stat, {
					k: "Платформа",
					v: `${fmt(total)} / 100`
				}),
				/* @__PURE__ */ jsx(Stat, {
					k: "Құжат",
					v: `${docs.length - missing.length}/${docs.length}`
				})
			]
		}),
		/* @__PURE__ */ jsxs(Card, {
			title: "Кезеңге дейін",
			children: [
				/* @__PURE__ */ jsx(StageClocks, { contest: profile.contest, school }),
				missing.length > 0 && /* @__PURE__ */ jsxs("p", {
					className: "mt-3 text-sm text-danger",
					children: ["Жүктелмеген: ", missing.map((d) => d.label).join("; ")]
				})
			]
		}),
		/* @__PURE__ */ jsx(Card, {
			title: "Экспорт",
			children: /* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ jsx("button", {
						type: "button",
						className: "h-11 rounded-xl border border-line px-4 text-sm font-semibold",
						onClick: () => exportWord(),
						children: "Бүкіл жұмыс · Word"
					}),
					profile.contest !== "steam" && /* @__PURE__ */ jsx("button", {
						type: "button",
						className: "h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-on",
						onClick: () => exportTheory(),
						children: "Зерттеу бөлімі және дереккөз"
					}),
					/* @__PURE__ */ jsx("button", {
						type: "button",
						className: "h-11 rounded-xl border border-line px-4 text-sm font-semibold",
						onClick: () => exportAi(),
						children: "ЖИ декларациясы"
					}),
					/* @__PURE__ */ jsx("button", {
						type: "button",
						className: "h-11 rounded-xl border border-line px-4 text-sm font-semibold",
						onClick: () => exportAnn(),
						children: "Аннотация"
					})
				]
			})
		}),
		/* @__PURE__ */ jsx(Card, {
			title: "Бүгінгі тапсырма",
			children: wrote ? /* @__PURE__ */ jsx("p", {
				className: "text-sm",
				children: "Бүгінгі жазба бар."
			}) : /* @__PURE__ */ jsx("button", {
				type: "button",
				className: "h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-on",
				onClick: () => setView("diary"),
				children: "Жазба қосу"
			})
		})
	] });
}
function teacherMark(profile, scores) {
	const rows = rubricFor(profile);
	return {
		rows,
		graded: rows.some((row) => scores[row.id] !== void 0),
		total: rows.reduce((a, row) => a + pointsOf(row.max, scores[row.id] ?? 0), 0),
		scores
	};
}
function markFor(profile, studentId, teacherScores, jury, juryScores) {
	const ids = jury?.[studentId] ?? [];
	if (!ids.length) return teacherMark(profile, teacherScores[studentId] ?? {});
	const rows = rubricFor(profile);
	const sheets = ids.map((id) => juryScores?.[studentId]?.[id] ?? {});
	const scores = {};
	rows.forEach((row) => {
		const vals = sheets.map((sheet) => sheet[row.id]).filter((v) => v !== void 0);
		if (vals.length) scores[row.id] = vals.reduce((a, b) => a + b, 0) / vals.length;
	});
	return teacherMark(profile, scores);
}
function StudentGrade() {
	const session = useStore((s) => s.session);
	const teacherScores = useStore((s) => s.teacherScores);
	const jury = useStore((s) => s.jury);
	const juryScores = useStore((s) => s.juryScores);
	const feedback = useStore((s) => s.feedback);
	const profile = useStore((s) => s.profile);
	const accounts = useStore((s) => s.accounts);
	const me = accounts.find((a) => a.id === session);
	const teacher = accounts.find((a) => a.id === me?.teacherId);
	const mark = markFor(profile, session, teacherScores, jury, juryScores);
	const note = feedback[session];
	return /* @__PURE__ */ jsxs(Card, {
		title: "Мұғалім бағалауы",
		children: [
			/* @__PURE__ */ jsxs("p", {
				className: "mb-3 text-sm text-muted",
				children: [
					(jury?.[session]?.length ? "Комиссия орташа балл қояды. " : ""),
					"Балды ",
					teacher?.name || "мұғалім",
					" қояды. Оқушы бұл санды өзгерте алмайды."
				]
			}),
			!mark.graded ? /* @__PURE__ */ jsx("p", {
				className: "rounded-xl bg-soft px-4 py-3 text-sm",
				children: "Мұғалім әлі бағаламады."
			}) : /* @__PURE__ */ jsxs(Fragment, { children: [
				/* @__PURE__ */ jsx("p", {
					className: "text-center text-5xl font-extrabold tabular-nums text-primary",
					children: fmt(mark.total)
				}),
				/* @__PURE__ */ jsx("p", {
					className: "mb-4 text-center text-sm text-muted",
					children: `${mark.rows.reduce((a, row) => a + row.max, 0)}-ден`
				}),
				mark.rows.map((row) => {
					const title = "title" in row ? row.title : row.text;
					const detail = "title" in row ? row.text : row.group;
					const value = mark.scores[row.id];
					return /* @__PURE__ */ jsxs("div", {
						className: "border-b border-line py-3",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "flex items-start justify-between gap-3",
							children: [/* @__PURE__ */ jsx("p", {
								className: "font-semibold",
								children: title
							}), /* @__PURE__ */ jsxs("p", {
								className: "shrink-0 tabular-nums font-bold text-primary",
								children: [
									value === void 0 ? "—" : fmt(pointsOf(row.max, value)),
									" / ",
									row.max
								]
							})]
						}), /* @__PURE__ */ jsx("p", {
							className: "mt-1 text-sm text-muted",
							children: detail
						})]
					}, row.id);
				})
			] }),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-4 border-t border-line pt-4",
				children: [/* @__PURE__ */ jsx("h3", {
					className: "mb-1 font-bold",
					children: "Пікір"
				}), note?.note ? /* @__PURE__ */ jsxs("p", {
					className: "text-sm",
					children: [note.status === "ok" ? "Мақұлданды. " : note.status === "revise" ? "Қайта қарау. " : "", note.note]
				}) : /* @__PURE__ */ jsx("p", {
					className: "text-sm text-muted",
					children: "Жазбаша пікір жоқ."
				})]
			})
		]
	});
}
function pad2(n) {
	return String(n).padStart(2, "0");
}
function StageClocks({ contest, school }) {
	const [now, setNow] = useState(Date.now());
	useEffect(() => {
		const id = window.setInterval(() => setNow(Date.now()), 1000);
		return () => window.clearInterval(id);
	}, []);
	const rows = [
		{ level: "Мектепішілік", iso: stageIso("school", contest, school), text: "Мектеп қорғауы" },
		{ level: "Аудандық", iso: stageIso("district", contest, school), text: "Аудандық кезең" },
		{ level: "Облыстық", iso: stageIso("region", contest, school), text: "Облыстық кезең" }
	];
	return /* @__PURE__ */ jsx("div", {
		className: "grid gap-3 sm:grid-cols-3",
		children: rows.map((d) => {
			const left = d.iso ? new Date(d.iso).getTime() - now : 0;
			const sec = Math.max(0, Math.floor(left / 1000));
			const days = Math.floor(sec / 86400);
			const hours = Math.floor(sec % 86400 / 3600);
			const mins = Math.floor(sec % 3600 / 60);
			const secs = sec % 60;
			return /* @__PURE__ */ jsxs("div", {
				className: "rounded-2xl border border-line bg-white p-4",
				children: [
					/* @__PURE__ */ jsx("p", { className: "text-xs font-bold uppercase tracking-wide text-primary", children: d.level }),
					/* @__PURE__ */ jsx("p", { className: "text-sm font-semibold", children: d.text }),
					/* @__PURE__ */ jsx("p", { className: "text-xs text-muted", children: d.iso ? d.iso.slice(0, 16).replace("T", " ") : "Күн қойылмаған" }),
					!d.iso
						? /* @__PURE__ */ jsx("p", { className: "mt-2 text-sm font-bold text-muted", children: "Әдіскер күн қояды" })
						: left <= 0
							? /* @__PURE__ */ jsx("p", { className: "mt-2 text-sm font-bold text-muted", children: "Өтті" })
							: /* @__PURE__ */ jsx("p", { className: "mt-2 text-2xl font-extrabold tabular-nums text-primary", children: `${days} күн  ${pad2(hours)}:${pad2(mins)}:${pad2(secs)}` })
				]
			}, d.level);
		})
	});
}
function exportTheory() {
	const s = useStore.getState();
	if (s.profile.contest === "steam") return;
	const me = s.accounts.find((a) => a.id === s.session);
	theorySourcesWord({
		studentName: me?.name || s.personName,
		profile: s.profile,
		stepFields: s.stepFields,
		sources: s.sources,
	});
}
function exportWord() {
	const s = useStore.getState();
	const me = s.accounts.find((a) => a.id === s.session);
	const school = s.schools.find((x) => x.id === me?.schoolId);
	const teacher = s.accounts.find((a) => a.id === me?.teacherId);
	const note = s.feedback[s.session];
	workToWord({
		studentName: me?.name || s.personName,
		school: school?.name,
		teacher: teacher?.name,
		profile: s.profile,
		stepFields: s.stepFields,
		stepDone: s.stepDone,
		diary: s.diary,
		stand: s.stand,
		ai: s.ai,
		sources: s.sources,
		defenseScript: s.defenseScript,
		uploads: s.uploads,
		literature: s.literature,
		consumer: s.consumer,
		analogs: s.analogs,
		requirements: s.requirements,
		contribution1: s.contribution1,
		contribution2: s.contribution2,
		teacherNote: note?.note,
		teacherStatus: note?.status
	});
}
function daysUntil(when) {
	const iso = {
		"5 қараша": "2026-11-05",
		"10 қараша": "2026-11-10",
		"16 қараша": "2026-11-16",
		"17–18 қараша": "2026-11-17",
		"25–26 қараша": "2026-11-25"
	}[when];
	if (!iso) return 0;
	return Math.max(0, Math.round((new Date(iso).getTime() - new Date(todayISO()).getTime()) / 864e5));
}
function openPrint(title, body) {
	const w = window.open("", "_blank");
	if (!w) return;
	w.document.write(`<!DOCTYPE html><html lang="kk"><head><meta charset="utf-8"><title>${title}</title><style>body{font-family:Georgia,serif;max-width:720px;margin:32px auto;line-height:1.5}h1{font-size:20px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #111;padding:6px;vertical-align:top}</style></head><body><h1>${title}</h1>${body}<script>window.print()<\/script></body></html>`);
	w.document.close();
}
function exportDiary() {
	openPrint("Зерттеу күнделігі", `<table><tr><th>Күн</th><th>Іс</th><th>Дерек</th><th>Сәтсіз</th><th>Рефлексия</th></tr>${useStore.getState().diary.map((d) => `<tr><td>${d.date}</td><td>${d.action}</td><td>${d.data}</td><td>${d.failed}</td><td>${d.reflection}</td></tr>`).join("")}</table>`);
}
function exportAi() {
	const a = useStore.getState().ai;
	openPrint("ЖИ декларациясы · 4-қосымша", a.used === "no" ? "<p>Жасанды интеллект пайдаланылмады.</p>" : `<table><tr><th>Өріс</th><th>Жауап</th></tr>
      <tr><td>Құрал және нұсқа</td><td>${a.tools} ${a.version}</td></tr>
      <tr><td>Кезең және мақсат</td><td>${a.stage}; ${a.purpose}</td></tr>
      <tr><td>Сұраныстар</td><td>${a.queries}</td></tr>
      <tr><td>Қайда қолданылды</td><td>${a.where}</td></tr>
      <tr><td>Тексеру</td><td>${a.verify}</td></tr>
      <tr><td>Автордың өзгерісі</td><td>${a.share}</td></tr></table>`);
}
function exportAnn() {
	const s = useStore.getState();
	openPrint("Аннотация", `<p><b>Тақырып:</b> ${s.profile.title || "—"}</p><p><b>Секция:</b> ${s.profile.section}</p><p><b>Мәселе:</b> ${s.stepFields.idea?.problem || ""}</p><p><b>Мақсат:</b> ${s.stepFields.plan?.goal || ""}</p><p><b>Әдіс:</b> ${s.stepFields.plan?.methods || ""}</p><p><b>Нәтиже:</b> ${s.stand.results || ""}</p><p><b>Қорытынды:</b> ${s.stand.conclusion || ""}</p>`);
}
function Stat({ k, v }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [/* @__PURE__ */ jsx("div", {
			className: "text-xs font-semibold text-muted",
			children: k
		}), /* @__PURE__ */ jsx("div", {
			className: "mt-1 text-xl font-extrabold tabular-nums",
			children: v
		})]
	});
}
function Project() {
	const profile = useStore((s) => s.profile);
	const setContest = useStore((s) => s.setContest);
	const setAge = useStore((s) => s.setAge);
	const setKind = useStore((s) => s.setKind);
	const patchProfile = useStore((s) => s.patchProfile);
	const dirs = directionsFor(profile.contest);
	const placed = placeSection(profile.contest, profile.section, profile.direction);
	const sections = dirs.find((d) => d.id === placed.direction)?.sections ?? dirs[0].sections;
	const kinds = profile.contest === "rgjk" ? RGJK_KINDS : ZERDE_KINDS;
	const ages = profile.contest === "zerde" ? ["2-4", "5-8"] : profile.contest === "steam" ? ["5-8", "9-11"] : ["9-11"];
	return /* @__PURE__ */ jsxs(Card, {
		title: "Жоба түрі",
		children: [
			/* @__PURE__ */ jsx("p", {
				className: "mb-4 text-sm text-muted",
				children: "STEAM өз бағыттарымен жүреді, РҒЖК секциясы жоқ. Теориялық түрі барлық байқауда бар."
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mb-4 flex flex-wrap gap-2",
				children: [/* @__PURE__ */ jsx(Pick, {
					on: profile.contest === "zerde",
					onClick: () => setContest("zerde"),
					label: "Зерде · 2–8"
				}), /* @__PURE__ */ jsx(Pick, {
					on: profile.contest === "rgjk",
					onClick: () => setContest("rgjk"),
					label: "РҒЖК · 9–11"
				}), /* @__PURE__ */ jsx(Pick, {
					on: profile.contest === "steam",
					onClick: () => setContest("steam"),
					label: "STEAM · мектеп"
				})]
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mb-2 text-sm font-semibold",
				children: "Бағыт"
			}),
			/* @__PURE__ */ jsx("div", {
				className: "mb-4 flex flex-wrap gap-2",
				children: dirs.map((d) => /* @__PURE__ */ jsx(Pick, {
					on: placed.direction === d.id,
					onClick: () => patchProfile({ direction: d.id, section: d.sections[0] }),
					label: d.label
				}, d.id))
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mb-2 text-sm font-semibold",
				children: "Секция"
			}),
			/* @__PURE__ */ jsx("div", {
				className: "mb-4 flex flex-col gap-2",
				children: sections.map((s) => /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: () => patchProfile({
						section: s,
						direction: placed.direction,
						kind: profile.kind === "theoretical" && !s.startsWith("Математика") ? "scientific" : profile.kind
					}),
					className: `rounded-xl border px-4 py-3 text-left text-sm font-semibold ${((sections as readonly string[]).includes(profile.section) ? profile.section : sections[0]) === s ? "border-primary bg-soft text-primary" : "border-line bg-white"}`,
					children: s
				}, s))
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mb-2 text-sm font-semibold",
				children: "Жас санаты"
			}),
			/* @__PURE__ */ jsx("div", {
				className: "mb-4 flex flex-wrap gap-2",
				children: ages.map((a) => /* @__PURE__ */ jsx(Pick, {
					on: profile.age === a,
					onClick: () => setAge(a),
					label: `${a} сынып`
				}, a))
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mb-2 text-sm font-semibold",
				children: "Түрі"
			}),
			/* @__PURE__ */ jsx("div", {
				className: "mb-4 flex flex-wrap gap-2",
				children: kinds.map((k) => /* @__PURE__ */ jsx(Pick, {
					on: profile.kind === k.id,
					onClick: () => setKind(k.id),
					label: k.label
				}, k.id))
			}),
			/* @__PURE__ */ jsx(Field, {
				label: "Тақырып",
				value: profile.title,
				onChange: (title) => patchProfile({ title }),
				placeholder: "Жұмыс тақырыбы"
			}),
			(profile.contest === "zerde" || profile.contest === "steam") && /* @__PURE__ */ jsxs(Fragment, { children: [
				/* @__PURE__ */ jsxs("label", {
					className: "mb-3 flex items-center gap-2 text-sm font-semibold",
					children: [/* @__PURE__ */ jsx("input", {
						type: "checkbox",
						checked: profile.team,
						onChange: (e) => patchProfile({ team: e.target.checked })
					}), profile.contest === "steam" ? "Команда (2–3 оқушы)" : "Команда (екі оқушы, бір жас санаты)"]
				}),
				/* @__PURE__ */ jsx(Field, {
					label: "1-автор",
					value: profile.author1,
					onChange: (author1) => patchProfile({ author1 }),
					placeholder: "Аты"
				}),
				profile.team && /* @__PURE__ */ jsx(Field, {
					label: "2-автор",
					value: profile.author2,
					onChange: (author2) => patchProfile({ author2 }),
					placeholder: "Аты"
				}),
				profile.contest === "steam" && profile.team && /* @__PURE__ */ jsx(Field, {
					label: "3-автор",
					value: profile.author3 || "",
					onChange: (author3) => patchProfile({ author3 }),
					placeholder: "Аты, болмаса бос"
				})
			] }),
			profile.contest === "steam" && /* @__PURE__ */ jsxs(Fragment, { children: [
				/* @__PURE__ */ jsx("p", {
					className: "mb-2 mt-2 text-sm text-muted",
					children: "Кемінде екі бағыт. Arts шешімнің өзіне кіреді: дизайн, интерфейс, этика. Постермен безендіру STEAM емес."
				}),
				/* @__PURE__ */ jsx("div", {
					className: "mb-3 flex flex-wrap gap-2",
					children: STEAM_TRACKS.map((track) => /* @__PURE__ */ jsx(Pick, {
						on: (profile.steamTracks ?? []).includes(track.id),
						onClick: () => {
							const cur = profile.steamTracks ?? [];
							patchProfile({ steamTracks: cur.includes(track.id) ? cur.filter((id) => id !== track.id) : [...cur, track.id] });
						},
						label: track.label
					}, track.id))
				}),
				(profile.steamTracks ?? []).length < 2 && /* @__PURE__ */ jsx("p", { className: "mb-2 text-sm text-danger", children: "Кемінде екі бағыт керек." }),
				!(profile.steamTracks ?? []).includes("art") && /* @__PURE__ */ jsx("p", { className: "mb-2 text-sm text-danger", children: "Arts жоқ. Онсыз бұл STEM болып қалады." }),
				/* @__PURE__ */ jsx(Field, { label: "Өнер шешімді қалай өзгертеді", area: true, value: profile.steamArt || "", onChange: (steamArt) => patchProfile({ steamArt }), placeholder: "Дизайн, қолданушы, этика. Безендіру емес." }),
				/* @__PURE__ */ jsx(Field, { label: "Шынайы аудитория", value: profile.steamAudience || "", onChange: (steamAudience) => patchProfile({ steamAudience }), placeholder: "Кім қолданады" }),
				/* @__PURE__ */ jsx(Field, { label: "1. Бағдар", area: true, value: profile.steamOrient || "", onChange: (steamOrient) => patchProfile({ steamOrient }), placeholder: "Өмірден алынған мәселе" }),
				/* @__PURE__ */ jsx(Field, { label: "2. Зерттеу және жоба", area: true, value: profile.steamResearch || "", onChange: (steamResearch) => patchProfile({ steamResearch }), placeholder: "Талап, идея, прототип жоспары" }),
				/* @__PURE__ */ jsx(Field, { label: "3. Сынақ", area: true, value: profile.steamTest || "", onChange: (steamTest) => patchProfile({ steamTest }), placeholder: "Не сыналды, не өтпеді" }),
				/* @__PURE__ */ jsx(Field, { label: "Рөлдер", area: true, value: profile.steamRoles || "", onChange: (steamRoles) => patchProfile({ steamRoles }), placeholder: "Кім жобалайды, кім сынайды, кім безендіреді" }),
				/* @__PURE__ */ jsx(Field, { label: "4. Қайта жасау және рефлексия", area: true, value: profile.steamImprove || "", onChange: (steamImprove) => patchProfile({ steamImprove }), placeholder: "Сәтсіздіктен кейін не өзгерді" })
			] })
		]
	});
}
function Pick({ on, onClick, label }) {
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		onClick,
		className: `h-11 rounded-full px-4 text-sm font-semibold ${on ? "bg-primary text-on" : "border border-line bg-bg text-ink"}`,
		children: label
	});
}
function Steps() {
	const [open, setOpen] = useState(null);
	const [gateMsg, setGateMsg] = useState("");
	const stepDone = useStore((s) => s.stepDone);
	const stepFields = useStore((s) => s.stepFields);
	const setStepField = useStore((s) => s.setStepField);
	const toggleStep = useStore((s) => s.toggleStep);
	const setView = useStore((s) => s.setView);
	const diary = useStore((s) => s.diary);
	const profile = useStore((s) => s.profile);
	const uploads = useStore((s) => s.uploads);
	const steps = stepsFor(profile.contest);
	const current = steps.find((s) => s.id === open);
	const index = current ? steps.findIndex((s) => s.id === current.id) : -1;
	if (!current) return /* @__PURE__ */ jsxs(Card, {
		title: "Дайындық қадамдары",
		children: [/* @__PURE__ */ jsx("p", {
			className: "mb-3 text-sm text-muted",
			children: "Қадамды басыңыз — ол жеке бетте ашылады."
		}), /* @__PURE__ */ jsx("div", {
			className: "space-y-2",
			children: steps.map((s) => /* @__PURE__ */ jsxs("button", {
				type: "button",
				onClick: () => setOpen(s.id),
				className: "flex w-full items-center gap-3 rounded-xl border border-line bg-bg px-3 py-2 text-left",
				children: [/* @__PURE__ */ jsx("span", {
					className: `flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${stepDone[s.id] ? "bg-primary text-on" : "bg-surface text-primary"}`,
					children: s.n
				}), /* @__PURE__ */ jsxs("span", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ jsx("span", {
						className: "block text-sm font-bold",
						children: s.title
					}), /* @__PURE__ */ jsx("span", {
						className: "block text-xs text-muted",
						children: stepDone[s.id] ? "Дайын" : "Ашық"
					})]
				})]
			}, s.id))
		})]
	});
	return /* @__PURE__ */ jsxs(Card, {
		title: `${current.n}. ${current.title}`,
		children: [
			/* @__PURE__ */ jsx("button", {
				type: "button",
				className: "mb-3 text-sm font-semibold text-primary",
				onClick: () => setOpen(null),
				children: "Барлық қадамға қайту"
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mb-3 text-sm text-muted",
				children: current.lead
			}),
			current.id === "diary" && /* @__PURE__ */ jsxs("p", {
				className: "mb-3 text-sm",
				children: [
					"Жазба саны: ",
					diary.length,
					". Бос күнделікпен бұл қадамды дайын деме."
				]
			}),
			current.fields.map((f) => /* @__PURE__ */ jsx(Field, {
				label: f.label,
				area: f.area,
				placeholder: f.placeholder,
				value: stepFields[current.id]?.[f.key] ?? "",
				onChange: (v) => setStepField(current.id, f.key, v)
			}, f.key)),
			current.id === "write" && /* @__PURE__ */ jsx(StructureChecks, {}),
			/* @__PURE__ */ jsx(StepPhotos, { stepId: current.id }),
			profile.contest !== "steam" && /* @__PURE__ */ jsx(Bibliography, {}),
			/* @__PURE__ */ jsx(Coach, { stepId: current.id }),
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ jsx("button", {
						type: "button",
						className: "h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-on",
						onClick: () => {
							if (current.id === "show" && profile.contest === "steam" && !stepDone.show) {
								const gate = steamGate(profile, uploads);
								if (!gate.ok) {
									setGateMsg(gate.missing.join(" · "));
									return;
								}
							}
							setGateMsg("");
							toggleStep(current.id);
						},
						children: stepDone[current.id] ? "Белгіні алу" : "Қадамды дайын деу"
					}),
					gateMsg && current.id === "show" && /* @__PURE__ */ jsx("p", { className: "w-full text-sm text-danger", children: `Көрсетуге жіберілмейді: ${gateMsg}` }),
					current.jump && /* @__PURE__ */ jsx("button", {
						type: "button",
						className: "h-11 rounded-xl border border-line bg-bg px-4 text-sm font-semibold",
						onClick: () => setView(current.jump),
						children: "Құралға өту"
					}),
					index > 0 && /* @__PURE__ */ jsx("button", {
						type: "button",
						className: "h-11 rounded-xl border border-line bg-bg px-4 text-sm font-semibold",
						onClick: () => setOpen(steps[index - 1].id),
						children: "Алдыңғы"
					}),
					index < steps.length - 1 && /* @__PURE__ */ jsx("button", {
						type: "button",
						className: "h-11 rounded-xl border border-line bg-bg px-4 text-sm font-semibold",
						onClick: () => setOpen(steps[index + 1].id),
						children: "Келесі"
					})
				]
			})
		]
	});
}
function StepPhotos({ stepId }) {
	const uploads = useStore((s) => s.uploads);
	const setUpload = useStore((s) => s.setUpload);
	const removeUpload = useStore((s) => s.removeUpload);
	const photos = Object.values(uploads).filter((u) => u.id.startsWith(`step:${stepId}:`));
	function onFile(file) {
		if (!file || photos.length >= 4) return;
		const reader = new FileReader();
		reader.onload = () => {
			const img = new Image();
			img.onload = () => {
				const scale = Math.min(1, 900 / img.width);
				const c = document.createElement("canvas");
				c.width = Math.max(1, Math.round(img.width * scale));
				c.height = Math.max(1, Math.round(img.height * scale));
				c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
				setUpload({
					id: `step:${stepId}:${crypto.randomUUID()}`,
					name: file.name,
					size: file.size,
					dataUrl: c.toDataURL("image/jpeg", 0.72),
					uploadedAt: todayISO(),
				});
			};
			img.src = String(reader.result);
		};
		reader.readAsDataURL(file);
	}
	return /* @__PURE__ */ jsxs("div", {
		className: "mb-4",
		children: [
			/* @__PURE__ */ jsx("p", { className: "mb-2 text-sm font-semibold", children: "Осы кезеңнің суреті" }),
			/* @__PURE__ */ jsx("input", {
				type: "file",
				accept: "image/*",
				className: "mb-2 block text-sm",
				onChange: (e) => {
					onFile(e.target.files?.[0]);
					e.target.value = "";
				},
			}),
			/* @__PURE__ */ jsx("div", {
				className: "flex flex-wrap gap-2",
				children: photos.map((p) => /* @__PURE__ */ jsxs("div", {
					className: "relative",
					children: [
						/* @__PURE__ */ jsx("img", { src: p.dataUrl, alt: "", className: "h-24 w-24 rounded-lg border border-line object-cover" }),
						/* @__PURE__ */ jsx("button", {
							type: "button",
							className: "absolute right-1 top-1 rounded bg-white px-1 text-xs text-danger",
							onClick: () => removeUpload(p.id),
							children: "×",
						}),
					],
				}, p.id)),
			}),
		],
	});
}
function Bibliography() {
	const sources = useStore((s) => s.sources);
	const addSource = useStore((s) => s.addSource);
	const setSource = useStore((s) => s.setSource);
	const removeSource = useStore((s) => s.removeSource);
	const [title, setTitle] = useState("");
	const [kind, setKind] = useState("scientific");
	return /* @__PURE__ */ jsxs("div", {
		className: "mb-4 rounded-xl border border-line bg-white p-3",
		children: [
			/* @__PURE__ */ jsx("p", { className: "mb-1 text-sm font-semibold", children: "Әдебиеттер тізімі" }),
			/* @__PURE__ */ jsx("p", { className: "mb-2 text-xs text-muted", children: "Зерттеу бөлімі, кіріспе және дереккөз «Рәсімдеу» бетінде жазылады. Осы тізім сол бетке де түседі." }),
			/* @__PURE__ */ jsx("button", {
				type: "button",
				className: "mb-3 h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-on",
				onClick: () => exportTheory(),
				children: "Зерттеу бөлімі мен дереккөзді Word-қа",
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mb-2 flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ jsx(Pick, { on: kind === "scientific", onClick: () => setKind("scientific"), label: "Ғылыми" }),
					/* @__PURE__ */ jsx(Pick, { on: kind === "popular", onClick: () => setKind("popular"), label: "Ғылыми-көпшілік" }),
				],
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mb-2 flex gap-2",
				children: [
					/* @__PURE__ */ jsx("input", {
						className: "h-11 flex-1 rounded-xl border border-line bg-bg px-3 text-sm",
						value: title,
						onChange: (e) => setTitle(e.target.value),
						placeholder: "Автор, атау, жыл",
					}),
					/* @__PURE__ */ jsx("button", {
						type: "button",
						className: "h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-on",
						onClick: () => {
							if (!title.trim()) return;
							addSource(title.trim(), kind);
							setTitle("");
						},
						children: "Қосу",
					}),
				],
			}),
			sources.length === 0 ? /* @__PURE__ */ jsx("p", { className: "text-sm text-muted", children: "Әлі бос." }) : /* @__PURE__ */ jsx("ol", {
				className: "list-decimal space-y-1 pl-5 text-sm",
				children: sources.map((src) => /* @__PURE__ */ jsxs("li", {
					children: [
						src.title,
						" · ",
						src.kind === "scientific" ? "ғылыми" : "көпшілік",
						" ",
						/* @__PURE__ */ jsx("button", { type: "button", className: "text-primary", onClick: () => setSource(src.id, { kind: src.kind === "scientific" ? "popular" : "scientific" }), children: "түрі" }),
						" ",
						/* @__PURE__ */ jsx("button", { type: "button", className: "text-danger", onClick: () => removeSource(src.id), children: "өшіру" }),
					],
				}, src.id)),
			}),
		],
	});
}
function Coach({ stepId }) {
	const stepFields = useStore((s) => s.stepFields);
	const diary = useStore((s) => s.diary);
	const sources = useStore((s) => s.sources);
	const profile = useStore((s) => s.profile);
	const stand = useStore((s) => s.stand);
	const rows = stepFit(stepId, {
		fields: stepFields[stepId] ?? {},
		diary: diary.filter((d) => d.action.trim()).length,
		sources: sources.length,
		scientific: sources.filter((s) => s.kind === "scientific").length,
		stand: stand.results || "",
	});
	const [tip, setTip] = useState("");
	const [err, setErr] = useState("");
	const [busy, setBusy] = useState(false);
	async function ask() {
		setBusy(true);
		setErr("");
		const text = Object.values(stepFields[stepId] ?? {}).join("\n");
		const misses = rows.filter((r) => !r.ok).map((r) => r.text).join("; ");
		try {
			const result = await askCoach({ data: { step: stepId, text, contest: profile.contest, misses } });
			if (result.ok) setTip(result.text);
			else setErr(result.error);
		} catch {
			setErr("ЖИ жауап бермеді");
		}
		setBusy(false);
	}
	return /* @__PURE__ */ jsxs("div", {
		className: "mb-4 rounded-xl border border-line p-3",
		children: [
			/* @__PURE__ */ jsx("p", { className: "mb-2 text-sm font-semibold", children: "Критерийге сәйкестік" }),
			/* @__PURE__ */ jsx("ul", {
				className: "mb-3 space-y-1",
				children: rows.map((row) => /* @__PURE__ */ jsxs("li", {
					className: `flex items-center gap-2 rounded-lg px-2 py-1 text-sm ${row.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`,
					children: [
						/* @__PURE__ */ jsx("span", { className: `h-2.5 w-2.5 shrink-0 rounded-full ${row.ok ? "bg-emerald-500" : "animate-pulse bg-red-500"}` }),
						row.text,
					],
				}, row.text)),
			}),
			/* @__PURE__ */ jsx("button", {
				type: "button",
				disabled: busy,
				className: "h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-on disabled:opacity-60",
				onClick: ask,
				children: busy ? "ЖИ ойланып жатыр…" : "ЖИ ұсыныс",
			}),
			err && /* @__PURE__ */ jsx("p", { className: "mt-2 text-sm text-danger", children: err }),
			tip && /* @__PURE__ */ jsx("p", { className: "mt-2 whitespace-pre-wrap text-sm", children: tip }),
		],
	});
}
function StructureChecks() {
	const checks = useStore((s) => s.checks);
	const toggleCheck = useStore((s) => s.toggleCheck);
	return /* @__PURE__ */ jsx("ul", {
		className: "mb-4 space-y-1",
		children: STRUCTURE.map((name) => {
			const id = `struct:${name}`;
			return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("label", {
				className: "flex min-h-11 items-center gap-2 text-sm",
				children: [/* @__PURE__ */ jsx("input", {
					type: "checkbox",
					checked: !!checks[id],
					onChange: () => toggleCheck(id)
				}), name]
			}) }, name);
		})
	});
}
function Idea() {
	const profile = useStore((s) => s.profile);
	const stepFields = useStore((s) => s.stepFields);
	const setStepField = useStore((s) => s.setStepField);
	const literature = useStore((s) => s.literature);
	const setLiterature = useStore((s) => s.setLiterature);
	const consumer = useStore((s) => s.consumer);
	const analogs = useStore((s) => s.analogs);
	const requirements = useStore((s) => s.requirements);
	const setExtra = useStore((s) => s.setExtra);
	const applyIdea = useStore((s) => s.applyIdea);
	const list = IDEAS.filter((i) => i.section === profile.section && i.ages.includes(profile.age) && (i.kinds.includes(profile.kind) || i.kinds.length === 0));
	const shown = list.length ? list : IDEAS.filter((i) => i.section === profile.section);
	const checks = ideaVerdict(profile.kind, profile.contest, stepFields, literature, consumer, analogs, requirements);
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs(Card, {
		title: "Идеяны критерийге салу",
		children: [
			/* @__PURE__ */ jsxs("p", {
				className: "mb-3 text-sm text-muted",
				children: [
					"Таңдалған түр: ",
					kindLabel(profile.kind),
					". Төмендегі белгілер 1-блоктың ресми көрсеткіші."
				]
			}),
			/* @__PURE__ */ jsx(Field, {
				label: "Мәселе",
				value: stepFields.idea?.problem ?? "",
				onChange: (v) => setStepField("idea", "problem", v),
				placeholder: "Не бұзылған"
			}),
			/* @__PURE__ */ jsx(Field, {
				label: "Сұрақ немесе талап",
				area: true,
				value: stepFields.idea?.question ?? "",
				onChange: (v) => setStepField("idea", "question", v),
				placeholder: "Нені тексересің"
			}),
			/* @__PURE__ */ jsx(Field, {
				label: "Неге өзекті",
				value: stepFields.idea?.why ?? "",
				onChange: (v) => setStepField("idea", "why", v),
				placeholder: "Дереккөз немесе өмірлік қажеттілік"
			}),
			contestFamily(profile.contest) === "rgjk" && profile.kind !== "applied" && /* @__PURE__ */ jsxs("div", {
				className: "mb-3 flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ jsx(Pick, {
						on: literature === "scientific",
						onClick: () => setLiterature("scientific"),
						label: "Ғылыми әдебиет"
					}),
					/* @__PURE__ */ jsx(Pick, {
						on: literature === "popular",
						onClick: () => setLiterature("popular"),
						label: "Ғылыми-көпшілік"
					}),
					/* @__PURE__ */ jsx(Pick, {
						on: literature === "none",
						onClick: () => setLiterature("none"),
						label: "Дереккөз жоқ"
					})
				]
			}),
			contestFamily(profile.contest) === "rgjk" && profile.kind === "applied" && /* @__PURE__ */ jsxs(Fragment, { children: [
				/* @__PURE__ */ jsx(Field, {
					label: "Тұтынушы",
					value: consumer,
					onChange: (v) => setExtra("consumer", v),
					placeholder: "Кім пайдаланады"
				}),
				/* @__PURE__ */ jsx(Field, {
					label: "Аналог",
					value: analogs,
					onChange: (v) => setExtra("analogs", v),
					placeholder: "Не бар қазір"
				}),
				/* @__PURE__ */ jsx(Field, {
					label: "Талап",
					value: requirements,
					onChange: (v) => setExtra("requirements", v),
					placeholder: "Шешім не істеуі керек"
				})
			] }),
			/* @__PURE__ */ jsx("ul", {
				className: "space-y-2",
				children: checks.map((c) => /* @__PURE__ */ jsxs("li", {
					className: `rounded-xl px-3 py-2 text-sm ${c.pass ? "bg-soft" : "bg-bg"}`,
					children: [/* @__PURE__ */ jsxs("span", {
						className: "font-bold",
						children: [c.pass ? "Сай" : "Әлі жоқ", " · "]
					}), c.label]
				}, c.label))
			})
		]
	}), /* @__PURE__ */ jsx(Card, {
		title: "Осы секциядағы қаңқа",
		children: shown.length === 0 ? /* @__PURE__ */ jsx("p", {
			className: "text-sm text-muted",
			children: "Бұл секцияға дайын қаңқа жоқ."
		}) : /* @__PURE__ */ jsx("ul", {
			className: "space-y-3",
			children: shown.map((idea) => /* @__PURE__ */ jsxs("li", {
				className: "rounded-xl border border-line p-3",
				children: [
					/* @__PURE__ */ jsx("p", {
						className: "font-bold",
						children: idea.title
					}),
					/* @__PURE__ */ jsx("p", {
						className: "mt-1 text-sm",
						children: idea.problem
					}),
					/* @__PURE__ */ jsx("button", {
						type: "button",
						className: "mt-2 h-11 rounded-xl bg-soft px-4 text-sm font-semibold text-primary",
						onClick: () => applyIdea(idea.title, idea.problem, idea.question),
						children: "Осы қаңқаны алу"
					})
				]
			}, idea.id))
		})
	})] });
}
function ideaVerdict(kind, contest, fields, literature, consumer, analogs, requirements) {
	const problem = fields.idea?.problem ?? "";
	const question = fields.idea?.question ?? "";
	const why = fields.idea?.why ?? "";
	const methods = fields.plan?.methods ?? "";
	if (contestFamily(contest) === "rgjk" && kind === "applied") return [
		{
			pass: problem.trim().length >= 12,
			label: "Практикалық міндет бірмәнді"
		},
		{
			pass: consumer.trim().length >= 3,
			label: "Тұтынушы аталған"
		},
		{
			pass: analogs.trim().length >= 3,
			label: "Аналог ескерілген"
		},
		{
			pass: requirements.trim().length >= 3,
			label: "Талап жазылған"
		}
	];
	if (contestFamily(contest) === "rgjk") return [
		{
			pass: problem.trim().length >= 12,
			label: "Мәселе мен мақсат бірмәнді"
		},
		{
			pass: literature === "scientific" && why.trim().length >= 8,
			label: "Өзектілік ғылыми әдебиетке сүйенеді"
		},
		{
			pass: question.trim().length >= 8,
			label: "Гипотеза немесе зерттеу сұрағы бар"
		}
	];
	return [
		{
			pass: problem.trim().length >= 8 && question.trim().length >= 8,
			label: "Мәселе мен сұрақ түсінікті"
		},
		{
			pass: why.trim().length >= 8,
			label: "Өмір, оқу немесе қажеттілікпен байланыс бар"
		},
		{
			pass: methods.trim().length >= 4,
			label: "Жоспарда кемінде бір әдіс тұр"
		}
	];
}
function TeacherScore() {
	const selected = useStore((s) => s.selectedStudent);
	const teacherScores = useStore((s) => s.teacherScores);
	const jury = useStore((s) => s.jury);
	const juryScores = useStore((s) => s.juryScores);
	const setJuryScore = useStore((s) => s.setJuryScore);
	const setTeacherScore = useStore((s) => s.setTeacherScore);
	const setView = useStore((s) => s.setView);
	const accounts = useStore((s) => s.accounts);
	const projects = useStore((s) => s.projects);
	const session = useStore((s) => s.session);
	const student = accounts.find((s) => s.id === selected);
	const me = accounts.find((a) => a.id === session);
	const onJury = (jury?.[selected] ?? []).includes(session);
	const mine = !!student && student.schoolId === me?.schoolId && (student.teacherId === session || onJury);
	const project = mine ? projects[selected] : void 0;
	const scores = (onJury ? juryScores?.[selected]?.[session] : teacherScores[selected]) ?? {};
	const contest = project?.profile.contest ?? "zerde";
	const kind = project?.profile.kind ?? "research";
	const rows = project ? rubricFor(project.profile) : [];
	const total = rows.reduce((a, row) => a + pointsOf(row.max, scores[row.id] ?? 0), 0);
	const averaged = project ? markFor(project.profile, selected, teacherScores, jury, juryScores) : null;
	return /* @__PURE__ */ jsxs(Card, {
		title: "Мұғалім бағалауы",
		children: [
			/* @__PURE__ */ jsx("p", {
				className: "mb-3 text-sm text-muted",
				children: "Оқушы өзін бағаламайды. Әр көрсеткіш 5 балл: 1, 2, 3, 4 немесе 5."
			}),
			!mine && /* @__PURE__ */ jsx("p", {
				className: "mb-3 text-sm",
				children: "Алдымен сыныптан өз оқушыңызды ашыңыз. Басқа мұғалімнің оқушысы көрінбейді."
			}),
			mine && student && /* @__PURE__ */ jsxs(Fragment, { children: [
				/* @__PURE__ */ jsxs("button", {
					type: "button",
					className: "mb-3 text-sm font-semibold text-primary",
					onClick: () => setView("review"),
					children: [student.name, " — қайту"]
				}),
				/* @__PURE__ */ jsx("p", {
					className: "text-center text-5xl font-extrabold tabular-nums text-primary",
					children: fmt(total)
				}),
				/* @__PURE__ */ jsx("p", {
					className: "mb-4 text-center text-sm text-muted",
					children: "мұғалім бағасы"
				}),
				averaged && onJury && /* @__PURE__ */ jsx("p", {
					className: "mb-4 text-center text-sm text-muted",
					children: `Комиссия орташа: ${fmt(averaged.total)}`
				}),
				rows.map((item) => /* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-center justify-between gap-2 border-b border-line py-3",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "min-w-0 max-w-xl flex-1",
						children: [
							/* @__PURE__ */ jsx("p", { className: "text-xs font-semibold text-muted", children: item.group }),
							/* @__PURE__ */ jsx("p", { className: "text-sm", children: item.text })
						]
					}), /* @__PURE__ */ jsx(Level, {
						value: scores[item.id] ?? 0,
						onChange: (n) => onJury ? setJuryScore(student.id, session, item.id, n) : setTeacherScore(student.id, item.id, n)
					})]
				}, item.id))
			] })
		]
	});
}
function Level({ value, onChange }) {
	return /* @__PURE__ */ jsx("div", {
		className: "flex gap-1",
		children: [1, 2, 3, 4, 5].map((n) => /* @__PURE__ */ jsx("button", {
			type: "button",
			onClick: () => onChange(n / 5),
			className: `h-11 w-11 rounded-lg text-sm font-bold tabular-nums ${Math.abs((value || 0) * 5 - n) < 0.05 ? "bg-primary text-on" : "border border-line bg-white text-ink"}`,
			children: String(n)
		}, n))
	});
}
function Diary() {
	const diary = useStore((s) => s.diary);
	const addDiary = useStore((s) => s.addDiary);
	const removeDiary = useStore((s) => s.removeDiary);
	const profile = useStore((s) => s.profile);
	const contribution1 = useStore((s) => s.contribution1);
	const contribution2 = useStore((s) => s.contribution2);
	const setContribution = useStore((s) => s.setContribution);
	const [date, setDate] = useState(todayISO());
	const [action, setAction] = useState("");
	const [data, setData] = useState("");
	const [change, setChange] = useState("");
	const [failed, setFailed] = useState("");
	const [reflection, setReflection] = useState("");
	const [author, setAuthor] = useState("");
	const streak = streakFrom(diary.filter((d) => d.action.trim()).map((d) => d.date));
	function save() {
		if (!action.trim() && !failed.trim()) return;
		addDiary({
			date,
			action,
			data,
			change,
			failed,
			reflection,
			author
		});
		setAction("");
		setData("");
		setChange("");
		setFailed("");
		setReflection("");
	}
	return /* @__PURE__ */ jsxs(Card, {
		title: "Зерттеу күнделігі",
		children: [
			/* @__PURE__ */ jsxs("p", {
				className: "mb-3 text-sm text-muted",
				children: [
					"Серия қазір ",
					streak,
					". Ол тек жазбасы бар күннен өседі."
				]
			}),
			/* @__PURE__ */ jsxs("label", {
				className: "mb-3 block text-sm font-semibold",
				children: ["Күні", /* @__PURE__ */ jsx("input", {
					className: "mt-1 h-11 w-full rounded-xl border border-line bg-bg px-3",
					type: "date",
					value: date,
					onChange: (e) => setDate(e.target.value)
				})]
			}),
			/* @__PURE__ */ jsx(Field, {
				label: "Не істелді",
				value: action,
				onChange: setAction,
				placeholder: "Нақты әрекет"
			}),
			/* @__PURE__ */ jsx(Field, {
				label: "Дерек немесе өлшем",
				value: data,
				onChange: setData,
				placeholder: "Сан, бақылау, сурет"
			}),
			/* @__PURE__ */ jsx(Field, {
				label: "Не өзгерді",
				value: change,
				onChange: setChange,
				placeholder: "Жоспардан ауытқу"
			}),
			/* @__PURE__ */ jsx(Field, {
				label: "Сәтсіз сынақ",
				area: true,
				value: failed,
				onChange: setFailed,
				placeholder: "Не шықпады — жасырма"
			}),
			/* @__PURE__ */ jsx(Field, {
				label: "Рефлексия",
				area: true,
				value: reflection,
				onChange: setReflection,
				placeholder: "Не үйрендім"
			}),
			profile.team && /* @__PURE__ */ jsx(Field, {
				label: "Кім істеді",
				value: author,
				onChange: setAuthor,
				placeholder: "1 немесе 2-автор"
			}),
			/* @__PURE__ */ jsx("button", {
				type: "button",
				className: "h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-on",
				onClick: save,
				children: "Жазбаны сақтау"
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-5 space-y-3",
				children: [diary.length === 0 && /* @__PURE__ */ jsx("p", {
					className: "text-sm text-muted",
					children: "Әлі жазба жоқ."
				}), diary.map((d) => /* @__PURE__ */ jsxs("article", {
					className: "border-l-4 border-primary bg-bg px-3 py-2 text-sm",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ jsx("strong", { children: d.date }), /* @__PURE__ */ jsx("button", {
								type: "button",
								className: "text-danger",
								onClick: () => removeDiary(d.id),
								children: "Өшіру"
							})]
						}),
						/* @__PURE__ */ jsxs("p", { children: ["Іс: ", d.action || "—"] }),
						/* @__PURE__ */ jsxs("p", { children: ["Дерек: ", d.data || "—"] }),
						/* @__PURE__ */ jsxs("p", { children: ["Сәтсіз: ", d.failed || "—"] }),
						/* @__PURE__ */ jsxs("p", { children: ["Рефлексия: ", d.reflection || "—"] })
					]
				}, d.id))]
			}),
			/* @__PURE__ */ jsx("h3", {
				className: "mb-2 mt-6 font-bold",
				children: "Авторлық үлес"
			}),
			/* @__PURE__ */ jsx(Field, {
				label: profile.author1 || "1-автор",
				area: true,
				value: contribution1,
				onChange: (v) => setContribution(1, v),
				placeholder: "Не істеді"
			}),
			profile.team && /* @__PURE__ */ jsx(Field, {
				label: profile.author2 || "2-автор",
				area: true,
				value: contribution2,
				onChange: (v) => setContribution(2, v),
				placeholder: "Не істеді"
			})
		]
	});
}
var THEMES = {
	paper: {
		bg: "#f7f3ec",
		ink: "#1c2430",
		accent: "#0d9488",
		name: "Қағаз"
	},
	teal: {
		bg: "#0f766e",
		ink: "#f8fafc",
		accent: "#fde68a",
		name: "Жасыл"
	},
	white: {
		bg: "#ffffff",
		ink: "#0f172a",
		accent: "#0d9488",
		name: "Ақ"
	},
	ink: {
		bg: "#0f172a",
		ink: "#f8fafc",
		accent: "#38bdf8",
		name: "Қараңғы"
	}
};
function Stand() {
	const stand = useStore((s) => s.stand);
	const setStand = useStore((s) => s.setStand);
	const addStandItem = useStore((s) => s.addStandItem);
	const moveStandItem = useStore((s) => s.moveStandItem);
	const resizeStandItem = useStore((s) => s.resizeStandItem);
	const removeStandItem = useStore((s) => s.removeStandItem);
	const [panel, setPanel] = useState("center");
	const [selected, setSelected] = useState(null);
	const canvasRef = useRef(null);
	const theme = THEMES[stand.theme ?? "paper"];
	const items = stand.items ?? [];
	const chosen = items.find((it) => it.id === selected);
	function onUpload(file) {
		const reader = new FileReader();
		reader.onload = () => {
			const img = new Image();
			img.onload = () => {
				const scale = Math.min(1, 900 / Math.max(img.width, img.height));
				const c = document.createElement("canvas");
				c.width = Math.max(1, Math.round(img.width * scale));
				c.height = Math.max(1, Math.round(img.height * scale));
				c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
				addStandItem({
					src: c.toDataURL("image/jpeg", .82),
					panel,
					x: 12,
					y: 28,
					w: 70,
					caption: ""
				});
			};
			img.src = String(reader.result);
		};
		reader.readAsDataURL(file);
	}
	async function download() {
		if (!useStore.getState().session) return;
		if (!canvasRef.current) return;
		const w = 1200;
		const h = 800;
		const c = document.createElement("canvas");
		c.width = w;
		c.height = h;
		const ctx = c.getContext("2d");
		if (!ctx) return;
		ctx.fillStyle = "#e2e8f0";
		ctx.fillRect(0, 0, w, h);
		const cols = [
			180,
			760,
			180
		];
		const gap = 20;
		let x = 20;
		const panels = [
			[
				"left",
				"Әдіс",
				stand.methods
			],
			[
				"center",
				stand.title || "Тақырып",
				`${stand.problem}\n\n${stand.results}`
			],
			[
				"right",
				"Қорытынды",
				stand.conclusion
			]
		];
		for (let i = 0; i < panels.length; i++) {
			const [id, title, body] = panels[i];
			const pw = cols[i];
			ctx.fillStyle = theme.bg;
			ctx.fillRect(x, 20, pw, 760);
			ctx.fillStyle = theme.accent;
			ctx.fillRect(x, 20, pw, 8);
			ctx.fillStyle = theme.ink;
			ctx.font = "bold 22px sans-serif";
			ctx.fillText(title.slice(0, 28), x + 16, 64);
			ctx.font = "16px sans-serif";
			wrap(ctx, body || "", x + 16, 96, pw - 32, 22);
			for (const it of items.filter((im) => im.panel === id)) {
				const image = await loadImg(it.src);
				const iw = pw * it.w / 100;
				const ih = image.height / image.width * iw;
				ctx.drawImage(image, x + pw * it.x / 100, 20 + 760 * it.y / 100, iw, ih);
			}
			x += pw + gap;
		}
		const a = document.createElement("a");
		a.href = c.toDataURL("image/png");
		a.download = "stand.png";
		a.click();
	}
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs(Card, {
		title: "Стенд мазмұны",
		children: [
			/* @__PURE__ */ jsx("p", {
				className: "mb-3 text-sm text-muted",
				children: "Аты-жөн, мектеп, логотип, өңір жазылмайды. Суретті канваға қойып, сүйреңіз."
			}),
			/* @__PURE__ */ jsx(Field, {
				label: "Тақырып",
				value: stand.title,
				onChange: (title) => setStand({ title }),
				placeholder: "Жұмыс тақырыбы"
			}),
			/* @__PURE__ */ jsx(Field, {
				label: "Мәселе және мақсат",
				area: true,
				value: stand.problem,
				onChange: (problem) => setStand({ problem }),
				placeholder: "Ортаңғы панель"
			}),
			/* @__PURE__ */ jsx(Field, {
				label: "Әдіс",
				area: true,
				value: stand.methods,
				onChange: (methods) => setStand({ methods }),
				placeholder: "Сол панель"
			}),
			/* @__PURE__ */ jsx(Field, {
				label: "Нәтиже",
				area: true,
				value: stand.results,
				onChange: (results) => setStand({ results }),
				placeholder: "Ортаңғы панель"
			}),
			/* @__PURE__ */ jsx(Field, {
				label: "Қорытынды",
				area: true,
				value: stand.conclusion,
				onChange: (conclusion) => setStand({ conclusion }),
				placeholder: "Оң панель"
			}),
			/* @__PURE__ */ jsx(Field, {
				label: "Дереккөз",
				value: stand.sources,
				onChange: (sources) => setStand({ sources }),
				placeholder: "Қысқа тізім"
			}),
			/* @__PURE__ */ jsxs("label", {
				className: "flex min-h-11 items-start gap-2 text-sm font-semibold",
				children: [/* @__PURE__ */ jsx("input", {
					type: "checkbox",
					className: "mt-1",
					checked: stand.anonymous,
					onChange: (e) => setStand({ anonymous: e.target.checked })
				}), "Стендте аты-жөн, мектеп, логотип және өңір жоқ"]
			})
		]
	}), /* @__PURE__ */ jsxs(Card, {
		title: "Канва",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "mb-3 flex flex-wrap items-center gap-2",
				children: [
					Object.keys(THEMES).map((key) => /* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: () => setStand({ theme: key }),
						className: `h-11 rounded-full px-4 text-sm font-semibold ${stand.theme === key ? "bg-primary text-on" : "border border-line bg-bg"}`,
						children: THEMES[key].name
					}, key)),
					/* @__PURE__ */ jsxs("label", {
						className: "flex h-11 cursor-pointer items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-on",
						children: [
							/* @__PURE__ */ jsx(ImagePlus, { size: 16 }),
							"Сурет қосу",
							/* @__PURE__ */ jsx("input", {
								type: "file",
								accept: "image/*",
								className: "hidden",
								onChange: (e) => {
									const file = e.target.files?.[0];
									if (file) onUpload(file);
									e.target.value = "";
								}
							})
						]
					}),
					/* @__PURE__ */ jsxs("button", {
						type: "button",
						className: "flex h-11 items-center gap-2 rounded-full border border-line bg-bg px-4 text-sm font-semibold",
						onClick: () => void download(),
						children: [/* @__PURE__ */ jsx(Download, { size: 16 }), "Жүктеп алу"]
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mb-3 flex flex-wrap gap-2",
				children: [[
					"left",
					"center",
					"right"
				].map((p) => /* @__PURE__ */ jsx(Pick, {
					on: panel === p,
					onClick: () => setPanel(p),
					label: p === "left" ? "Сол" : p === "center" ? "Орта" : "Оң"
				}, p)), chosen && /* @__PURE__ */ jsxs(Fragment, { children: [
					/* @__PURE__ */ jsxs("label", {
						className: "flex items-center gap-2 text-sm font-semibold",
						children: ["Өлшем", /* @__PURE__ */ jsx("input", {
							type: "range",
							min: 20,
							max: 100,
							value: chosen.w,
							onChange: (e) => resizeStandItem(chosen.id, Number(e.target.value))
						})]
					}),
					/* @__PURE__ */ jsx("input", {
						className: "h-11 rounded-xl border border-line bg-bg px-3 text-sm",
						value: chosen.caption ?? "",
						placeholder: "Сурет атауы",
						onChange: (e) => setStand({ items: items.map((it) => it.id === chosen.id ? {
							...it,
							caption: e.target.value
						} : it) })
					}),
					/* @__PURE__ */ jsxs("button", {
						type: "button",
						className: "flex h-11 items-center gap-1 text-sm font-semibold text-danger",
						onClick: () => {
							removeStandItem(chosen.id);
							setSelected(null);
						},
						children: [/* @__PURE__ */ jsx(Trash2, { size: 16 }), "Өшіру"]
					})
				] })]
			}),
			/* @__PURE__ */ jsxs("div", {
				ref: canvasRef,
				className: "grid grid-cols-1 gap-2 rounded-xl bg-bg p-3 md:grid-cols-5",
				children: [
					/* @__PURE__ */ jsx(StandPanel, {
						id: "left",
						title: "Әдіс",
						body: stand.methods,
						theme,
						items,
						selected,
						onSelect: setSelected,
						onMove: moveStandItem
					}),
					/* @__PURE__ */ jsx(StandPanel, {
						id: "center",
						title: stand.title || "Тақырып",
						body: `${stand.problem}\n\n${stand.results}`,
						theme,
						items,
						selected,
						onSelect: setSelected,
						onMove: moveStandItem,
						wide: true
					}),
					/* @__PURE__ */ jsx(StandPanel, {
						id: "right",
						title: "Қорытынды",
						body: stand.conclusion,
						theme,
						items,
						selected,
						onSelect: setSelected,
						onMove: moveStandItem
					})
				]
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-2 text-sm text-muted",
				children: "Орта панель 60×80, бүйір 30×80. Суретке нөмір және атау қойыңыз. Аты-жөн суретте болмасын."
			})
		]
	})] });
}
function StandPanel({ id, title, body, theme, items, selected, onSelect, onMove, wide }) {
	return /* @__PURE__ */ jsxs("div", {
		className: `relative min-h-80 overflow-hidden rounded-lg border border-line p-3 text-xs ${wide ? "md:col-span-3" : ""}`,
		style: {
			background: theme.bg,
			color: theme.ink,
			borderTop: `6px solid ${theme.accent}`
		},
		children: [
			/* @__PURE__ */ jsx("p", {
				className: "font-bold",
				children: title
			}),
			/* @__PURE__ */ jsx("p", {
				className: "text-[10px] opacity-70",
				children: id === "center" ? "60×80" : "30×80"
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-2 whitespace-pre-wrap",
				children: body
			}),
			items.filter((it) => it.panel === id).map((it) => /* @__PURE__ */ jsxs("span", { children: [/* @__PURE__ */ jsx("img", {
				src: it.src,
				alt: "",
				draggable: false,
				onPointerDown: (e) => {
					e.preventDefault();
					onSelect(it.id);
					const box = (e.currentTarget.parentElement?.parentElement).getBoundingClientRect();
					const sx = e.clientX;
					const sy = e.clientY;
					const ox = it.x;
					const oy = it.y;
					const move = (ev) => {
						const x = Math.min(80, Math.max(0, ox + (ev.clientX - sx) / box.width * 100));
						const y = Math.min(80, Math.max(0, oy + (ev.clientY - sy) / box.height * 100));
						onMove(it.id, x, y);
					};
					const up = () => {
						window.removeEventListener("pointermove", move);
						window.removeEventListener("pointerup", up);
					};
					window.addEventListener("pointermove", move);
					window.addEventListener("pointerup", up);
				},
				className: `absolute cursor-grab rounded ${selected === it.id ? "ring-2 ring-primary" : ""}`,
				style: {
					left: `${it.x}%`,
					top: `${it.y}%`,
					width: `${it.w}%`
				}
			}), it.caption ? /* @__PURE__ */ jsxs("span", {
				className: "absolute text-[10px] font-semibold",
				style: {
					left: `${it.x}%`,
					top: `calc(${it.y}% + 4px)`
				},
				children: [
					items.filter((x) => x.panel === id).findIndex((x) => x.id === it.id) + 1,
					". ",
					it.caption
				]
			}) : null] }, it.id))
		]
	});
}
function loadImg(src) {
	return new Promise((resolve) => {
		const img = new Image();
		img.onload = () => resolve(img);
		img.src = src;
	});
}
function wrap(ctx, text, x, y, max, lh) {
	const words = text.split(/\s+/);
	let line = "";
	let yy = y;
	for (const word of words) {
		const next = line ? `${line} ${word}` : word;
		if (ctx.measureText(next).width > max) {
			ctx.fillText(line, x, yy);
			line = word;
			yy += lh;
			if (yy > 760) return;
		} else line = next;
	}
	if (line) ctx.fillText(line, x, yy);
}
function Defense() {
	const checks = useStore((s) => s.checks);
	const toggleCheck = useStore((s) => s.toggleCheck);
	const defenseScript = useStore((s) => s.defenseScript);
	const setDefenseScript = useStore((s) => s.setDefenseScript);
	const markRehearsed = useStore((s) => s.markRehearsed);
	const rehearsed = useStore((s) => s.rehearsed);
	const profile = useStore((s) => s.profile);
	const uploads = useStore((s) => s.uploads);
	const gate = profile.contest === "steam" ? steamGate(profile, uploads) : { ok: true, missing: [] };
	const parts = [
		{
			key: "intro",
			label: "Кіріспе",
			sec: 60
		},
		{
			key: "method",
			label: "Әдіс",
			sec: 120
		},
		{
			key: "result",
			label: "Нәтиже",
			sec: 120
		},
		{
			key: "end",
			label: "Қорытынды",
			sec: 60
		}
	];
	const [part, setPart] = useState(0);
	const [left, setLeft] = useState(parts[0].sec);
	const [on, setOn] = useState(false);
	useEffect(() => {
		if (!on) return;
		const id = window.setInterval(() => {
			setLeft((s) => {
				if (s > 1) return s - 1;
				setPart((p) => {
					if (p >= parts.length - 1) {
						setOn(false);
						markRehearsed();
						return p;
					}
					setLeft(parts[p + 1].sec);
					return p + 1;
				});
				return 0;
			});
		}, 1e3);
		return () => window.clearInterval(id);
	}, [on, markRehearsed]);
	const questions = QUESTIONS.filter((q) => (q.contest === "both" || q.contest === profile.contest || q.contest === contestFamily(profile.contest)) && (!q.kinds || q.kinds.includes(profile.kind)) && !(profile.contest === "steam" && q.id === "q4"));
	const current = parts[part];
	return /* @__PURE__ */ jsxs(Card, {
		title: "Қорғау қаңқасы",
		children: [
			!gate.ok && /* @__PURE__ */ jsx("p", { className: "mb-3 text-sm text-danger", children: `Қорғау жабық: ${gate.missing.join(" · ")}` }),
			/* @__PURE__ */ jsx("p", {
				className: "mb-3 text-sm text-muted",
				children: "1 + 2 + 2 + 1 минут. Әр бөлімнің мәтінін жазыңыз."
			}),
			/* @__PURE__ */ jsx("div", {
				className: "mb-3 flex flex-wrap gap-2",
				children: parts.map((p, i) => /* @__PURE__ */ jsxs("button", {
					type: "button",
					onClick: () => {
						setOn(false);
						setPart(i);
						setLeft(p.sec);
					},
					className: `h-11 rounded-full px-4 text-sm font-semibold ${i === part ? "bg-primary text-on" : "border border-line bg-bg"}`,
					children: [
						p.label,
						" · ",
						p.sec / 60,
						" мин"
					]
				}, p.key))
			}),
			/* @__PURE__ */ jsxs("p", {
				className: "text-center text-5xl font-extrabold tabular-nums text-primary",
				children: [
					String(Math.floor(left / 60)).padStart(2, "0"),
					":",
					String(left % 60).padStart(2, "0")
				]
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mb-3 text-center text-sm text-muted",
				children: current.label
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mb-4 flex justify-center gap-2",
				children: [/* @__PURE__ */ jsx("button", {
					type: "button",
					className: "h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-on",
					onClick: () => setOn((v) => !v),
					children: on ? "Тоқтату" : "Бастау"
				}), /* @__PURE__ */ jsx("button", {
					type: "button",
					className: "h-11 rounded-xl border border-line px-4 text-sm font-semibold",
					onClick: () => {
						setOn(false);
						setPart(0);
						setLeft(parts[0].sec);
					},
					children: "Басынан"
				})]
			}),
			rehearsed && /* @__PURE__ */ jsx("p", {
				className: "mb-3 text-sm",
				children: "Толық жүгіру бітті."
			}),
			/* @__PURE__ */ jsx(Field, {
				label: `${current.label} мәтіні`,
				area: true,
				value: defenseScript[current.key],
				onChange: (v) => setDefenseScript({ [current.key]: v }),
				placeholder: "Осы бөлімде не айтасыз"
			}),
			/* @__PURE__ */ jsx("ul", {
				className: "space-y-1",
				children: questions.map((q) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("label", {
					className: "flex min-h-11 items-start gap-2 py-1 text-sm",
					children: [/* @__PURE__ */ jsx("input", {
						className: "mt-1",
						type: "checkbox",
						checked: !!checks[q.id],
						onChange: () => toggleCheck(q.id)
					}), q.text]
				}) }, q.id))
			})
		]
	});
}
function Docs() {
	const profile = useStore((s) => s.profile);
	const checks = useStore((s) => s.checks);
	const toggleCheck = useStore((s) => s.toggleCheck);
	const ai = useStore((s) => s.ai);
	const setAi = useStore((s) => s.setAi);
	const uploads = useStore((s) => s.uploads);
	const setUpload = useStore((s) => s.setUpload);
	const removeUpload = useStore((s) => s.removeUpload);
	const docs = documentsFor(profile);
	const used = ai.used ?? "";
	function onFile(id, file) {
		if (file.size > 4e6) return;
		const reader = new FileReader();
		reader.onload = () => setUpload({
			id,
			name: file.name,
			size: file.size,
			dataUrl: String(reader.result),
			uploadedAt: todayISO()
		});
		reader.readAsDataURL(file);
	}
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		profile.contest !== "steam" && /* @__PURE__ */ jsxs(Card, {
			title: "ЖИ: не рұқсат, не тыйым",
			children: [/* @__PURE__ */ jsx("p", {
				className: "mb-2 text-sm",
				children: "Қағида: шешімді адам қабылдайды, жасанды интеллект тек көмектеседі."
			}), /* @__PURE__ */ jsxs("ul", {
				className: "space-y-1 text-sm text-danger",
				children: [
					/* @__PURE__ */ jsx("li", { children: "Дайын мәтін немесе мазмұн бөлімін ЖИ-мен жазуға болмайды." }),
					/* @__PURE__ */ jsx("li", { children: "Бастапқы дерек, нәтиже, талдау, қорытынды жасауға болмайды." }),
					/* @__PURE__ */ jsx("li", { children: "Жалған дереккөз шығаруға болмайды." }),
					/* @__PURE__ */ jsx("li", { children: "Пайдалануды жасыруға болмайды." })
				]
			})]
		}),
		profile.contest !== "steam" && /* @__PURE__ */ jsxs(Card, {
			title: "ЖИ декларациясы · 4-қосымша",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "mb-4 flex flex-wrap gap-2",
					children: [/* @__PURE__ */ jsx(Pick, {
						on: used === "no",
						onClick: () => setAi({ used: "no" }),
						label: "Пайдаланбадым"
					}), /* @__PURE__ */ jsx(Pick, {
						on: used === "yes",
						onClick: () => setAi({ used: "yes" }),
						label: "Пайдаландым"
					})]
				}),
				used === "no" && /* @__PURE__ */ jsx("p", {
					className: "text-sm",
					children: "Кестені толтырудың қажеті жоқ."
				}),
				used !== "no" && /* @__PURE__ */ jsxs(Fragment, { children: [
					/* @__PURE__ */ jsx(Field, {
						label: "1. Құралдың атауы",
						value: ai.tools ?? "",
						onChange: (tools) => setAi({ tools }),
						placeholder: "Grok, ChatGPT"
					}),
					/* @__PURE__ */ jsx(Field, {
						label: "Нұсқасы",
						value: ai.version ?? "",
						onChange: (version) => setAi({ version }),
						placeholder: "Белгісіз болса, бос"
					}),
					/* @__PURE__ */ jsx(Field, {
						label: "2. Қай кезеңде",
						value: ai.stage ?? "",
						onChange: (stage) => setAi({ stage }),
						placeholder: "Кіріспе, талдау"
					}),
					/* @__PURE__ */ jsx(Field, {
						label: "Не үшін",
						value: ai.purpose ?? "",
						onChange: (purpose) => setAi({ purpose }),
						placeholder: "Тілдік түзету, кілт сөз"
					}),
					/* @__PURE__ */ jsx(Field, {
						label: "3. Сұраныстар",
						area: true,
						value: ai.queries ?? "",
						onChange: (queries) => setAi({ queries }),
						placeholder: "Не сұрадың"
					}),
					/* @__PURE__ */ jsx(Field, {
						label: "4. Қайда қолданылды",
						area: true,
						value: ai.where ?? "",
						onChange: (where) => setAi({ where }),
						placeholder: "Бет, слайд"
					}),
					/* @__PURE__ */ jsx(Field, {
						label: "5. Қалай тексердің",
						area: true,
						value: ai.verify ?? "",
						onChange: (verify) => setAi({ verify }),
						placeholder: "Дереккөзбен салыстырдым"
					}),
					/* @__PURE__ */ jsx(Field, {
						label: "6. Өзің не өзгерттің",
						area: true,
						value: ai.share ?? "",
						onChange: (share) => setAi({ share }),
						placeholder: "Не қосқан"
					})
				] })
			]
		}),
		profile.contest !== "steam" && /* @__PURE__ */ jsx(Bibliography, {}),
		/* @__PURE__ */ jsx(Card, {
			title: "Этика және қауіпсіздік",
			children: /* @__PURE__ */ jsx("ul", { children: ETHICS.map((e) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("label", {
				className: "flex min-h-11 items-center gap-2 text-sm",
				children: [/* @__PURE__ */ jsx("input", {
					type: "checkbox",
					checked: !!checks[`eth:${e.id}`],
					onChange: () => toggleCheck(`eth:${e.id}`)
				}), e.label]
			}) }, e.id)) })
		}),
		/* @__PURE__ */ jsxs(Card, {
			title: "Құжаттар пакеті",
			children: [/* @__PURE__ */ jsx("p", {
				className: "mb-3 text-sm text-muted",
				children: "Белгі тек файл жүктелгенде шығады. Мұғалім мен әдіскер сол файлды ашады."
			}), /* @__PURE__ */ jsx("ul", {
				className: "space-y-3",
				children: docs.map((d) => {
					const file = uploads[d.id];
					return /* @__PURE__ */ jsxs("li", {
						className: "rounded-xl border border-line p-3",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "flex items-start justify-between gap-2",
							children: [/* @__PURE__ */ jsxs("p", {
								className: "text-sm font-semibold",
								children: [file ? "Жүктелді · " : "Жоқ · ", d.label]
							}), file && /* @__PURE__ */ jsx("button", {
								type: "button",
								className: "text-sm text-danger",
								onClick: () => removeUpload(d.id),
								children: "Өшіру"
							})]
						}), file ? /* @__PURE__ */ jsx("button", {
							type: "button",
							className: "mt-1 block text-sm font-semibold text-primary",
							onClick: () => {
								if (!useStore.getState().session) return;
								const a = document.createElement("a");
								a.href = file.dataUrl;
								a.download = file.name;
								a.click();
							},
							children: file.name
						}) : /* @__PURE__ */ jsxs("label", {
							className: "mt-2 flex h-11 cursor-pointer items-center justify-center rounded-xl bg-primary text-sm font-semibold text-on",
							children: ["Файл жүктеу", /* @__PURE__ */ jsx("input", {
								type: "file",
								className: "hidden",
								onChange: (e) => {
									const f = e.target.files?.[0];
									if (f) onFile(d.id, f);
									e.target.value = "";
								}
							})]
						})]
					}, d.id);
				})
			})]
		})
	] });
}

function FormatDesk() {
	const profile = useStore((s) => s.profile);
	const patchProfile = useStore((s) => s.patchProfile);
	const stepFields = useStore((s) => s.stepFields);
	const setStepField = useStore((s) => s.setStepField);
	const sources = useStore((s) => s.sources);
	const stand = useStore((s) => s.stand);
	const uploads = useStore((s) => s.uploads);
	const setUpload = useStore((s) => s.setUpload);
	const removeUpload = useStore((s) => s.removeUpload);
	const accounts = useStore((s) => s.accounts);
	const schools = useStore((s) => s.schools);
	const session = useStore((s) => s.session);
	const personName = useStore((s) => s.personName);
	const [tip, setTip] = useState("");
	const [busy, setBusy] = useState(false);
	const [fileRows, setFileRows] = useState(null);
	const [fileName, setFileName] = useState("");
	const [excerpt, setExcerpt] = useState("");
	const form = stepFields.format ?? {};
	const photos = Object.values(uploads).filter((file) => file.id.startsWith("format:fig:"));
	function val(key, fallback) {
		return form[key] ?? fallback ?? "";
	}
	const sourceText = val("sourcesText", sources.map((s) => s.title).join("\n"));
	const sourceLines = sourceText.split("\n").map((s) => s.trim()).filter(Boolean);
	const captions = val("captions", "").split("\n");
	const theory = val("theory", stepFields.write?.theory || "");
	const bag = {
		title: profile.title,
		problem: val("problem", stepFields.idea?.problem || ""),
		goal: val("goal", stepFields.plan?.goal || ""),
		tasks: val("tasks", stepFields.plan?.tasks || ""),
		theory,
		result: val("result", stepFields.data?.collected || stand.results || ""),
		conclusion: val("conclusion", stand.conclusion || ""),
		annotation: val("annotation", ""),
		appendix: val("appendix", ""),
		sources: sourceLines.map((title) => ({ title })),
		captions,
		photos: photos.length,
	};
	const rows = formatCheck(bag);
	function field(label, key, placeholder, fallback, tall) {
		return /* @__PURE__ */ jsxs("label", {
			className: "mb-3 block text-sm font-semibold",
			children: [
				label,
				/* @__PURE__ */ jsx("textarea", {
					className: `mt-1 w-full rounded-xl border border-line bg-bg p-3 font-normal ${tall ? "min-h-40" : "min-h-20"}`,
					value: val(key, fallback),
					placeholder,
					onChange: (e) => setStepField("format", key, e.target.value),
				}),
			],
		});
	}
	function savePaper() {
		const me = accounts.find((a) => a.id === session);
		const school = schools.find((s) => s.id === me?.schoolId);
		const teacher = accounts.find((a) => a.id === me?.teacherId);
		const state = useStore.getState();
		for (const src of [...state.sources]) state.removeSource(src.id);
		for (const line of sourceLines) state.addSource(line, "scientific");
		formatPaper({
			studentName: me?.name || personName,
			school: school?.name,
			teacher: teacher?.name,
			title: profile.title,
			section: profile.section,
			annotation: bag.annotation,
			problem: bag.problem,
			goal: bag.goal,
			tasks: bag.tasks,
			methods: val("methods", stepFields.plan?.methods || ""),
			theory: bag.theory,
			result: bag.result,
			conclusion: bag.conclusion,
			appendix: bag.appendix,
			sources: bag.sources,
			captions,
			photos,
		});
	}
	function addPhoto(file) {
		if (!file || photos.length >= 6) return;
		const reader = new FileReader();
		reader.onload = () => {
			const img = new Image();
			img.onload = () => {
				const scale = Math.min(1, 900 / img.width);
				const c = document.createElement("canvas");
				c.width = Math.max(1, Math.round(img.width * scale));
				c.height = Math.max(1, Math.round(img.height * scale));
				c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
				setUpload({
					id: `format:fig:${crypto.randomUUID()}`,
					name: file.name,
					size: file.size,
					dataUrl: c.toDataURL("image/jpeg", 0.72),
					uploadedAt: new Date().toISOString(),
				});
			};
			img.src = String(reader.result);
		};
		reader.readAsDataURL(file);
	}
	async function onWord(file) {
		if (!file) return;
		setFileName(file.name);
		setTip("");
		setBusy(true);
		try {
			const report = await inspectWord(file);
			setFileRows(report.rows);
			setExcerpt(report.excerpt);
			const misses = report.rows.filter((row) => !row.ok).map((row) => row.text).join("; ");
			const result = await askFormat({ data: { misses, text: report.excerpt } });
			setTip(result.ok ? result.text : result.error);
		} catch {
			setFileRows([{ text: "Файл оқылмады", ok: false, hint: ".docx жүктеңіз." }]);
			setTip("");
		} finally {
			setBusy(false);
		}
	}
	async function askDraft() {
		if (busy) return;
		setBusy(true);
		setTip("");
		try {
			const misses = rows.filter((row) => !row.ok).map((row) => row.text).join("; ");
			const result = await askFormat({
				data: { misses, text: [bag.annotation, bag.problem, bag.theory, bag.result, bag.conclusion, sourceText].join("\n").slice(0, 3500) },
			});
			setTip(result.ok ? result.text : result.error);
		} catch {
			setTip("ЖИ жауап бермеді");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ jsx(Card, {
				title: "Рәсімдеу стандарты",
				children: /* @__PURE__ */ jsx("ul", {
					className: "space-y-1 text-sm",
					children: PAPER_STANDARD.map((rule) => /* @__PURE__ */ jsx("li", { children: rule }, rule)),
				}),
			}),
			/* @__PURE__ */ jsxs(Card, {
				title: "Жұмыс мәтіні",
				children: [
					/* @__PURE__ */ jsx("p", { className: "mb-3 text-sm text-muted", children: "Зерттеу бөлімін және қалған бөлімдерді осында жазыңыз. «Стандартпен Word» батырмасы қаріп, кегль, жиек, мазмұн, бөлім, дереккөз, қосымша және сурет жазуын өзі қояды." }),
					/* @__PURE__ */ jsxs("label", {
						className: "mb-3 block text-sm font-semibold",
						children: ["Тақырып", /* @__PURE__ */ jsx("input", {
							className: "mt-1 h-11 w-full rounded-xl border border-line bg-bg px-3 font-normal",
							value: profile.title,
							onChange: (e) => patchProfile({ title: e.target.value }),
						})],
					}),
					field("Аннотация", "annotation", "Не зерттелді, не шықты", "", false),
					field("Кіріспе · мәселе", "problem", "Не бұзылған", stepFields.idea?.problem || "", false),
					field("Кіріспе · мақсат", "goal", "Бір сөйлем", stepFields.plan?.goal || "", false),
					field("Кіріспе · міндеттер", "tasks", "3–5 міндет", stepFields.plan?.tasks || "", false),
					field("Кіріспе · әдіс", "methods", "Қандай әдіс", stepFields.plan?.methods || "", false),
					field("Зерттеу бөлімі", "theory", "Ұғым, бұрынғы зерттеу, өз талдау. Сілтеме [1] түрінде.", stepFields.write?.theory || "", true),
					field("Нәтижелер", "result", "Не шықты. Суретке мәтінде (сурет 1) деп сілтеңіз.", stepFields.data?.collected || stand.results || "", true),
					field("Қорытынды", "conclusion", "Нәтижеге сүйенген түйін", stand.conclusion || "", false),
					field("Дереккөздер", "sourcesText", "Әр жолға біреу: Автор, атау, жыл", sources.map((s) => s.title).join("\n"), true),
					field("Қосымша А", "appendix", "Кесте, сауалнама, код. Болмаса: жоқ", "", true),
					field("Сурет атаулары", "captions", "Әр жол — бір сурет. Бірінші жол бірінші суретке.", "", false),
					/* @__PURE__ */ jsxs("div", {
						className: "flex flex-wrap gap-2",
						children: photos.map((photo) => /* @__PURE__ */ jsxs("div", {
							className: "relative",
							children: [
								/* @__PURE__ */ jsx("img", { src: photo.dataUrl, alt: "", className: "h-24 w-24 rounded-lg border border-line object-cover" }),
								/* @__PURE__ */ jsx("button", { type: "button", className: "absolute right-1 top-1 rounded bg-white px-1 text-xs text-danger", onClick: () => removeUpload(photo.id), children: "×" }),
							],
						}, photo.id)),
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "mt-3 flex h-11 cursor-pointer items-center justify-center rounded-xl border border-line text-sm font-semibold",
						children: ["Сурет қосу", /* @__PURE__ */ jsx("input", { type: "file", accept: "image/*", className: "hidden", onChange: (e) => { addPhoto(e.target.files?.[0]); e.target.value = ""; } })],
					}),
				],
			}),
			/* @__PURE__ */ jsx(Card, {
				title: "Жазылған мәтін толық па",
				children: /* @__PURE__ */ jsx("ul", {
					className: "space-y-1 text-sm",
					children: rows.map((row) => /* @__PURE__ */ jsx("li", {
						className: row.ok ? "font-semibold text-emerald-700" : "font-semibold text-danger",
						children: row.text,
					}, row.text)),
				}),
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ jsx("button", { type: "button", className: "h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-on", onClick: savePaper, children: "Стандартпен Word" }),
					/* @__PURE__ */ jsx("button", { type: "button", className: "h-11 rounded-xl border border-line px-4 text-sm font-semibold", disabled: busy, onClick: () => void askDraft(), children: busy ? "Күтіңіз…" : "ЖИ мәтінді тексерсін" }),
				],
			}),
			/* @__PURE__ */ jsxs(Card, {
				title: "Өз Word файлың",
				children: [
					/* @__PURE__ */ jsx("p", { className: "mb-3 text-sm text-muted", children: ".docx салыңыз. Қаріп, кегль, жиек, интервал, абзац, бөлім, сілтеме, дереккөз, қосымша және сурет жазуы түсімен белгіленеді." }),
					/* @__PURE__ */ jsxs("label", {
						className: "flex h-11 cursor-pointer items-center justify-center rounded-xl bg-primary text-sm font-semibold text-on",
						children: [busy ? "Тексерілуде…" : "Word жүктеу", /* @__PURE__ */ jsx("input", {
							type: "file",
							accept: ".docx,.doc,application/vnd.openxmlformats-officedocument.wordprocessingml.document",
							className: "hidden",
							disabled: busy,
							onChange: (e) => { void onWord(e.target.files?.[0]); e.target.value = ""; },
						})],
					}),
					fileName && /* @__PURE__ */ jsx("p", { className: "mt-2 text-sm font-semibold", children: fileName }),
					fileRows && /* @__PURE__ */ jsx("ul", {
						className: "mt-3 space-y-2 text-sm",
						children: fileRows.map((row) => /* @__PURE__ */ jsxs("li", {
							children: [
								/* @__PURE__ */ jsx("p", { className: row.ok ? "font-semibold text-emerald-700" : "font-semibold text-danger", children: row.text }),
								!row.ok && /* @__PURE__ */ jsx("p", { className: "text-muted", children: row.hint }),
							],
						}, row.text)),
					}),
				],
			}),
			tip && /* @__PURE__ */ jsx(Card, { title: "ЖИ ұсынысы", children: /* @__PURE__ */ jsx("p", { className: "whitespace-pre-wrap text-sm", children: tip }) }),
		],
	});
}

export { Platform };

