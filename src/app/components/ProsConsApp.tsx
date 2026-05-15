"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ArgumentTag, ProsConsItem } from "@/types/pros-cons";
import { clampWeight, generateId, normalizeTag } from "@/types/pros-cons";
import { argumentCategoryLabel } from "@/lib/argument-tags";
import { buildShareSummary, type TieBreakLine } from "@/lib/share-summary";
import type { Locale } from "@/lib/ui-strings";
import { t } from "@/lib/ui-strings";
import { ArgumentModal } from "./ArgumentModal";
import { ShareCaptureOverlay } from "./ShareCaptureOverlay";
import { StatisticsPanel, type StatDisplayMode } from "./StatisticsPanel";

const LEGACY_STORAGE_KEY = "pros-and-cons:v1";
const DATA_STORAGE_KEY = "prokontra-data-v2";
const PREFS_STORAGE_KEY = "prokontra-prefs";

type PersistShape = {
  version: 2;
  statement: string;
  pros: ProsConsItem[];
  cons: ProsConsItem[];
  started: boolean;
};

type PrefsShape = {
  theme: "light" | "dark" | "system";
  locale: Locale;
  statMode: StatDisplayMode;
  shareWatermark: boolean;
};

function sumWeights(items: ProsConsItem[]): number {
  return items.reduce((acc, it) => acc + clampWeight(it.weight), 0);
}

function topItem(items: ProsConsItem[]): ProsConsItem | null {
  if (items.length === 0) return null;
  return items.reduce((best, cur) => {
    const cw = clampWeight(cur.weight);
    const bw = clampWeight(best.weight);
    if (cw > bw) return cur;
    return best;
  });
}

function normalizeItem(raw: Partial<ProsConsItem> | null): ProsConsItem | null {
  if (!raw || typeof raw.id !== "string") return null;
  const tag = normalizeTag(raw.tag);
  return {
    id: raw.id,
    text: typeof raw.text === "string" ? raw.text : "",
    weight: clampWeight(raw.weight),
    ...(tag ? { tag } : {}),
  };
}

function IconSun({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41" />
    </svg>
  );
}

function IconMoon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
    </svg>
  );
}

function IconMonitor({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <rect width="20" height="14" x="2" y="3" rx="2" />
      <path d="M8 21h8m-4-4v4" />
    </svg>
  );
}

function IconGlobe({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
    </svg>
  );
}

export function ProsConsApp() {
  const [bootstrapped, setBootstrapped] = useState(false);

  const [statement, setStatement] = useState("");
  const [started, setStarted] = useState(false);
  const [pros, setPros] = useState<ProsConsItem[]>([]);
  const [cons, setCons] = useState<ProsConsItem[]>([]);

  const [openModal, setOpenModal] = useState<null | "pro" | "con">(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const [locale, setLocale] = useState<Locale>("id");
  const [themePref, setThemePref] = useState<"light" | "dark" | "system">("system");
  const [statMode, setStatMode] = useState<StatDisplayMode>("relative");
  const [shareWatermark, setShareWatermark] = useState(true);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const prefsRaw = localStorage.getItem(PREFS_STORAGE_KEY);
        if (prefsRaw) {
          const p = JSON.parse(prefsRaw) as Partial<PrefsShape>;
          if (p.theme === "light" || p.theme === "dark" || p.theme === "system") setThemePref(p.theme);
          if (p.locale === "id" || p.locale === "en") setLocale(p.locale);
          if (p.statMode === "relative" || p.statMode === "absolute") setStatMode(p.statMode);
          if (typeof p.shareWatermark === "boolean") setShareWatermark(p.shareWatermark);
        }
      } catch {
        /* ignore */
      }

      try {
        let raw = localStorage.getItem(DATA_STORAGE_KEY);
        if (!raw) {
          const leg = localStorage.getItem(LEGACY_STORAGE_KEY);
          if (leg) {
            const old = JSON.parse(leg) as {
              statement?: string;
              pros?: ProsConsItem[];
              cons?: ProsConsItem[];
              started?: boolean;
            };
            const migrated: PersistShape = {
              version: 2,
              statement: typeof old.statement === "string" ? old.statement : "",
              pros: Array.isArray(old.pros) ? old.pros.map(normalizeItem).filter((x): x is ProsConsItem => Boolean(x)) : [],
              cons: Array.isArray(old.cons) ? old.cons.map(normalizeItem).filter((x): x is ProsConsItem => Boolean(x)) : [],
              started: Boolean(old.started),
            };
            localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(migrated));
            localStorage.removeItem(LEGACY_STORAGE_KEY);
            raw = localStorage.getItem(DATA_STORAGE_KEY);
          }
        }

        if (raw) {
          const data = JSON.parse(raw) as Partial<PersistShape>;
          if (typeof data.statement === "string") setStatement(data.statement);
          if (Array.isArray(data.pros)) {
            setPros(data.pros.map(normalizeItem).filter((x): x is ProsConsItem => Boolean(x)));
          }
          if (Array.isArray(data.cons)) {
            setCons(data.cons.map(normalizeItem).filter((x): x is ProsConsItem => Boolean(x)));
          }
          if (typeof data.started === "boolean") setStarted(data.started);
        }
      } catch {
        /* ignore */
      }

      setBootstrapped(true);
    });
  }, []);

  useEffect(() => {
    if (!bootstrapped) return;
    const payload: PersistShape = { version: 2, statement, pros, cons, started };
    try {
      localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      /* ignore */
    }
  }, [bootstrapped, statement, pros, cons, started]);

  useEffect(() => {
    if (!bootstrapped) return;
    const prefs: PrefsShape = { theme: themePref, locale, statMode, shareWatermark };
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      /* ignore */
    }
  }, [bootstrapped, themePref, locale, statMode, shareWatermark]);

  useEffect(() => {
    const apply = () => {
      const dark = themePref === "dark" || (themePref === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
      document.documentElement.classList.toggle("dark", dark);
    };
    apply();
    if (themePref !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [themePref]);

  const totals = useMemo(() => {
    const proTotal = sumWeights(pros);
    const conTotal = sumWeights(cons);
    const all = proTotal + conTotal;
    const proShare = all > 0 ? (proTotal / all) * 100 : 50;
    const conShare = all > 0 ? (conTotal / all) * 100 : 50;
    return { proTotal, conTotal, all, proShare, conShare };
  }, [pros, cons]);

  const lean = useMemo(() => {
    if (totals.proTotal > totals.conTotal) return "pro" as const;
    if (totals.conTotal > totals.proTotal) return "con" as const;
    return "tie" as const;
  }, [totals.conTotal, totals.proTotal]);

  const spotlight = useMemo(() => {
    if (lean === "pro") {
      const top = topItem(pros);
      return top ? ({ kind: "pro" as const, item: top } as const) : null;
    }
    if (lean === "con") {
      const top = topItem(cons);
      return top ? ({ kind: "con" as const, item: top } as const) : null;
    }
    const tp = topItem(pros);
    const tc = topItem(cons);
    if (!tp && !tc) return null;
    return { kind: "tie" as const, pro: tp, con: tc };
  }, [lean, pros, cons]);

  const tieBreakLine = useMemo((): TieBreakLine | null => {
    if (totals.proTotal !== totals.conTotal || totals.all <= 0) return null;
    const tp = topItem(pros);
    const tc = topItem(cons);
    if (!tp || !tc) return { kind: "no_args" as const };
    const wp = clampWeight(tp.weight);
    const wc = clampWeight(tc.weight);
    if (wp === wc) return { kind: "balanced_peaks" as const, proPeak: tp, conPeak: tc };
    if (wp > wc) return { kind: "peak_wins" as const, side: "pro" as const, proPeak: tp, conPeak: tc };
    return { kind: "peak_wins" as const, side: "con" as const, proPeak: tp, conPeak: tc };
  }, [totals.proTotal, totals.conTotal, totals.all, pros, cons]);

  const shareText = useMemo(
    () =>
      buildShareSummary({
        locale,
        statement,
        totals,
        spotlight,
        tieBreak: tieBreakLine,
      }),
    [locale, statement, totals, spotlight, tieBreakLine],
  );

  const copySummary = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate(12);
      }
    } catch {
      /* clipboard ditolak */
    }
  }, [shareText]);

  const addItem = useCallback((side: "pro" | "con", text: string, weight: number, tag?: ArgumentTag) => {
    const row: ProsConsItem = { id: generateId(), text, weight: clampWeight(weight) };
    if (tag) row.tag = tag;
    if (side === "pro") setPros((p) => [row, ...p]);
    else setCons((c) => [row, ...c]);
  }, []);

  const updateItem = useCallback((side: "pro" | "con", id: string, patch: Partial<Pick<ProsConsItem, "text" | "weight" | "tag">>) => {
    const apply = (items: ProsConsItem[]) =>
      items.map((it) => {
        if (it.id !== id) return it;
        const next: ProsConsItem = { ...it, ...patch };
        if (patch.weight !== undefined) next.weight = clampWeight(patch.weight);
        if ("tag" in patch) {
          if (patch.tag === undefined) {
            delete next.tag;
          } else next.tag = patch.tag;
        }
        return next;
      });
    if (side === "pro") setPros(apply);
    else setCons(apply);
  }, []);

  const removeItem = useCallback((side: "pro" | "con", id: string) => {
    if (side === "pro") setPros((p) => p.filter((it) => it.id !== id));
    else setCons((c) => c.filter((it) => it.id !== id));
  }, []);

  const resetAll = useCallback(() => {
    setStatement("");
    setStarted(false);
    setPros([]);
    setCons([]);
    try {
      localStorage.removeItem(DATA_STORAGE_KEY);
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const canStart = statement.trim().length > 0;

  const tieBreakUi =
    tieBreakLine && lean === "tie" && totals.all > 0
      ? tieBreakLine.kind === "no_args"
        ? t(locale, "tieBreakerNoArgs")
        : tieBreakLine.kind === "balanced_peaks"
          ? t(locale, "tieBreakBalanced", { w: String(clampWeight(tieBreakLine.proPeak.weight)) })
          : t(locale, "tieBreakPeak", {
              side: tieBreakLine.side === "pro" ? t(locale, "proAxis") : locale === "id" ? t(locale, "contraAxis") : "Con",
              w: String(clampWeight(tieBreakLine.side === "pro" ? tieBreakLine.proPeak.weight : tieBreakLine.conPeak.weight)),
              o: String(clampWeight(tieBreakLine.side === "pro" ? tieBreakLine.conPeak.weight : tieBreakLine.proPeak.weight)),
            })
      : null;

  return (
    <div className="relative flex min-h-full flex-1 flex-col">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(1200px_circle_at_20%_-10%,rgba(16,185,129,.18),transparent_55%),radial-gradient(900px_circle_at_90%_0%,rgba(244,63,94,.14),transparent_55%)] dark:bg-[radial-gradient(1200px_circle_at_20%_-10%,rgba(16,185,129,.12),transparent_55%),radial-gradient(900px_circle_at_90%_0%,rgba(244,63,94,.10),transparent_55%)]" />

      <header className="sticky top-0 z-30 border-b border-black/10 bg-background/80 px-4 py-4 backdrop-blur dark:border-white/10">
        <div className="mx-auto flex w-full max-w-lg flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-foreground/55">{t(locale, "heroTagline")}</p>
              <h1 className="truncate text-base font-semibold leading-tight">{t(locale, "heroTitle")}</h1>
            </div>
            {started ? (
              <button type="button" onClick={resetAll} className="shrink-0 rounded-xl border border-black/10 px-3 py-2 text-xs font-semibold hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10">
                {t(locale, "reset")}
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-full border border-black/15 p-0.5 dark:border-white/15" role="group" aria-label={t(locale, "themeLabel")}>
              {(
                [
                  { value: "light" as const, Icon: IconSun, label: t(locale, "themeLight") },
                  { value: "dark" as const, Icon: IconMoon, label: t(locale, "themeDark") },
                  { value: "system" as const, Icon: IconMonitor, label: t(locale, "themeSystem") },
                ] as const
              ).map(({ value, Icon, label }) => (
                <button key={value} type="button" onClick={() => setThemePref(value)} aria-pressed={themePref === value} aria-label={label} title={label} className={`grid size-10 place-items-center rounded-full transition-colors ${themePref === value ? "bg-emerald-600 text-white shadow-sm dark:bg-emerald-500" : "text-foreground/75 hover:bg-black/8 dark:hover:bg-white/10"}`}>
                  <Icon className="size-[1.15rem]" />
                </button>
              ))}
            </div>

            <button type="button" onClick={() => setLocale(locale === "id" ? "en" : "id")} aria-label={locale === "id" ? "Switch to English" : "Ganti ke Bahasa Indonesia"} title={locale === "id" ? "English" : "Bahasa Indonesia"} className="relative grid size-10 shrink-0 place-items-center rounded-full border border-black/15 text-foreground/80 transition-colors hover:bg-black/8 dark:border-white/15 dark:hover:bg-white/10">
              <IconGlobe className="size-[1.2rem]" />
              <span className="sr-only">
                {t(locale, "localeLabel")}: {locale.toUpperCase()}
              </span>
              <span className="pointer-events-none absolute bottom-1 right-1 flex h-4 min-w-4 items-center justify-center rounded bg-emerald-600 px-0.5 text-[8px] font-bold leading-none text-white dark:bg-emerald-500" aria-hidden>
                {locale}
              </span>
            </button>

            {started ? (
              <>
                <button type="button" onClick={() => void copySummary()} className="rounded-lg border border-black/15 bg-background px-3 py-1.5 text-xs font-semibold hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10">
                  {copied ? t(locale, "copied") : t(locale, "copySummary")}
                </button>
                <button type="button" onClick={() => setShareOpen(true)} className="rounded-lg border border-emerald-600/35 bg-emerald-600/10 px-3 py-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                  {t(locale, "shareScreen")}
                </button>
              </>
            ) : null}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-lg flex-1 px-4 pb-10 pt-5">
        {!started ? (
          <section className="rounded-3xl border border-black/10 bg-background/70 p-5 shadow-sm outline-1 outline-black/5 dark:border-white/10 dark:bg-background/40 dark:outline-white/10">
            <h2 className="text-lg font-semibold leading-tight">{t(locale, "onboardingTitle")}</h2>
            <p className="mt-2 text-sm leading-relaxed text-foreground/70">{t(locale, "onboardingLead")}</p>

            <label htmlFor="statement" className="mt-5 block text-sm font-medium">
              {t(locale, "labelStatement")}
            </label>
            <textarea id="statement" value={statement} onChange={(e) => setStatement(e.target.value)} rows={5} placeholder={locale === "id" ? 'Contoh: "Saya harus pindah ke kota yang lebih besar tahun ini."' : 'e.g. "I should move to a bigger city this year."'} className="mt-2 w-full resize-none rounded-2xl border border-black/15 bg-background px-4 py-3 text-base leading-relaxed outline-none focus:ring-2 focus:ring-emerald-500/40 dark:border-white/15" />

            <button type="button" disabled={!canStart} onClick={() => setStarted(true)} className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-2xl bg-emerald-600 px-5 text-base font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40">
              {t(locale, "continueAnalysis")}
            </button>
            <p className="mt-3 text-xs leading-relaxed text-foreground/55">{t(locale, "tipWeights")}</p>
          </section>
        ) : (
          <div className="space-y-4">
            <section className="rounded-3xl border border-black/10 bg-background/70 p-5 shadow-sm outline-1 outline-black/5 dark:border-white/10 dark:bg-background/40 dark:outline-white/10 sm:p-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-foreground/55">{t(locale, "labelStatement")}</p>
              <p className="mt-3 whitespace-pre-wrap text-xl font-semibold leading-snug tracking-tight sm:text-2xl sm:leading-tight">{statement.trim()}</p>
              <button type="button" onClick={() => setStarted(false)} className="mt-4 text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-400">
                {t(locale, "changeStatement")}
              </button>
            </section>

            <StatisticsPanel locale={locale} statMode={statMode} onStatModeChange={setStatMode} totals={totals} lean={lean} prosCount={pros.length} consCount={cons.length} />

            {tieBreakUi ? (
              <aside className="rounded-2xl border border-black/10 bg-black/3 px-4 py-3 text-sm leading-relaxed text-foreground/80 dark:border-white/10 dark:bg-white/5">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-foreground/50">{t(locale, "tieBreakerTitle")}</p>
                <p className="mt-1">{tieBreakUi}</p>
              </aside>
            ) : null}

            <section aria-label="Buka pengelolaan argumen" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button type="button" onClick={() => setOpenModal("pro")} className="inline-flex min-h-12 w-full items-center justify-center rounded-2xl border border-emerald-600/30 bg-emerald-600 px-4 text-base font-semibold text-white shadow-sm hover:bg-emerald-700 dark:border-emerald-500/25">
                {t(locale, "btnProManage")}
              </button>

              <button type="button" onClick={() => setOpenModal("con")} className="inline-flex min-h-12 w-full items-center justify-center rounded-2xl border border-rose-600/30 bg-rose-600 px-4 text-base font-semibold text-white shadow-sm hover:bg-rose-700 dark:border-rose-500/25">
                {t(locale, "btnConManage")}
              </button>
            </section>

            <section className="rounded-3xl border border-black/10 bg-background/70 p-5 shadow-sm outline-1 outline-black/5 dark:border-white/10 dark:bg-background/40 dark:outline-white/10 sm:p-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-foreground/55">{t(locale, "spotlightTitle")}</p>
              <p className="mt-1 text-sm font-semibold leading-snug">{t(locale, "spotlightLead")}</p>

              <div className="mt-4">
                {totals.all === 0 ? (
                  <p className="text-sm leading-relaxed text-foreground/65">{t(locale, "spotlightEmptyAll")}</p>
                ) : spotlight?.kind === "tie" ? (
                  <div className="space-y-3">
                    <p className="text-sm text-foreground/70">{t(locale, "spotlightTiedLead")}</p>
                    <div className="grid gap-3">
                      {spotlight.pro ? (
                        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/8 p-4">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-900/70 dark:text-emerald-200/80">{t(locale, "strongestProTag")}</p>
                          <p className="mt-2 whitespace-pre-wrap text-sm font-medium leading-relaxed">{spotlight.pro.text}</p>
                          <p className="mt-2 text-xs tabular-nums text-foreground/65">
                            {t(locale, "weightLabel")}: <span className="font-semibold text-foreground">{spotlight.pro.weight}</span>
                            {spotlight.pro.tag ? ` · ${argumentCategoryLabel(locale, spotlight.pro.tag)}` : ""}
                          </p>
                        </div>
                      ) : null}
                      {spotlight.con ? (
                        <div className="rounded-2xl border border-rose-500/20 bg-rose-500/8 p-4">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-rose-900/70 dark:text-rose-200/80">{t(locale, "strongestConTag")}</p>
                          <p className="mt-2 whitespace-pre-wrap text-sm font-medium leading-relaxed">{spotlight.con.text}</p>
                          <p className="mt-2 text-xs tabular-nums text-foreground/65">
                            {t(locale, "weightLabel")}: <span className="font-semibold text-foreground">{spotlight.con.weight}</span>
                            {spotlight.con.tag ? ` · ${argumentCategoryLabel(locale, spotlight.con.tag)}` : ""}
                          </p>
                        </div>
                      ) : null}
                    </div>
                  </div>
                ) : spotlight ? (
                  <div className={`rounded-2xl border p-4 ${spotlight.kind === "pro" ? "border-emerald-500/20 bg-emerald-500/8" : "border-rose-500/20 bg-rose-500/8"}`}>
                    <p className={`text-[10px] font-semibold uppercase tracking-[0.18em] ${spotlight.kind === "pro" ? "text-emerald-900/70 dark:text-emerald-200/80" : "text-rose-900/70 dark:text-rose-200/80"}`}>{spotlight.kind === "pro" ? t(locale, "strongestProFull") : t(locale, "strongestConFull")}</p>
                    <p className="mt-2 whitespace-pre-wrap text-sm font-medium leading-relaxed">{spotlight.item.text}</p>
                    <p className="mt-2 text-xs tabular-nums text-foreground/65">
                      {t(locale, "weightLabel")}: <span className="font-semibold text-foreground">{spotlight.item.weight}</span>
                      {spotlight.item.tag ? ` · ${argumentCategoryLabel(locale, spotlight.item.tag)}` : ""}
                    </p>
                  </div>
                ) : (
                  <p className="text-sm leading-relaxed text-foreground/65">{t(locale, "spotlightNoDominantSide")}</p>
                )}
              </div>
            </section>
          </div>
        )}
      </main>

      <ArgumentModal open={openModal === "pro"} locale={locale} side="pro" accentBarClass="bg-gradient-to-r from-emerald-500 via-emerald-400 to-teal-400" submitButtonClassName="bg-emerald-600 hover:bg-emerald-700" items={pros} onClose={() => setOpenModal(null)} onAdd={(text, weight, tag) => addItem("pro", text, weight, tag)} onUpdate={(id, patch) => updateItem("pro", id, patch)} onRemove={(id) => removeItem("pro", id)} />

      <ArgumentModal open={openModal === "con"} locale={locale} side="con" accentBarClass="bg-gradient-to-r from-rose-500 via-rose-400 to-orange-400" submitButtonClassName="bg-rose-600 hover:bg-rose-700" items={cons} onClose={() => setOpenModal(null)} onAdd={(text, weight, tag) => addItem("con", text, weight, tag)} onUpdate={(id, patch) => updateItem("con", id, patch)} onRemove={(id) => removeItem("con", id)} />

      <ShareCaptureOverlay open={shareOpen} onClose={() => setShareOpen(false)} locale={locale} statement={statement} totals={totals} lean={lean} statMode={statMode} showWatermark={shareWatermark} onWatermarkChange={setShareWatermark} />
    </div>
  );
}
