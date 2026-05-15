"use client";

import { useMemo } from "react";
import type { Locale } from "@/lib/ui-strings";
import { t } from "@/lib/ui-strings";

export type StatDisplayMode = "relative" | "absolute";

type Totals = {
  proTotal: number;
  conTotal: number;
  all: number;
  proShare: number;
  conShare: number;
};

type Lean = "pro" | "con" | "tie";

export function StatisticsPanel(props: { locale: Locale; statMode: StatDisplayMode; onStatModeChange: (m: StatDisplayMode) => void; totals: Totals; lean: Lean; prosCount: number; consCount: number }) {
  const { locale, statMode, onStatModeChange, totals, lean, prosCount, consCount } = props;

  const pctFmt = useMemo(
    () =>
      new Intl.NumberFormat(locale === "id" ? "id-ID" : "en-US", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 1,
      }),
    [locale],
  );
  const weightFmt = useMemo(() => new Intl.NumberFormat(locale === "id" ? "id-ID" : "en-US"), [locale]);

  const dirLabel: string = lean === "pro" ? t(locale, "towardPro") : lean === "con" ? t(locale, "towardCon") : t(locale, "balanced");

  const explanation = statMode === "relative" ? t(locale, "statisticsRelativeExplanation") : t(locale, "statisticsAbsoluteExplanation");

  const barAriaLabel = totals.all > 0 ? `Pro ${pctFmt.format(totals.proShare)}%, ${locale === "id" ? "Kontra" : "Con"} ${pctFmt.format(totals.conShare)}%` : t(locale, "barAriaNoData");

  return (
    <section aria-label={t(locale, "statistics")} className="relative overflow-hidden rounded-[1.75rem] border border-black/10 bg-background/80 p-5 shadow-[0_20px_50px_-24px_rgba(0,0,0,.35)] outline-1 outline-black/5 dark:border-white/10 dark:bg-background/50 dark:shadow-[0_24px_60px_-20px_rgba(0,0,0,.65)] dark:outline-white/10 sm:p-6">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(800px_circle_at_0%_0%,rgba(16,185,129,.14),transparent_50%),radial-gradient(700px_circle_at_100%_100%,rgba(244,63,94,.12),transparent_50%)] dark:bg-[radial-gradient(800px_circle_at_0%_0%,rgba(16,185,129,.10),transparent_50%),radial-gradient(700px_circle_at_100%_100%,rgba(244,63,94,.09),transparent_50%)]" />
      <div className="pointer-events-none absolute -right-24 -top-28 h-56 w-56 rounded-full bg-rose-400/15 blur-3xl dark:bg-rose-500/12" />
      <div className="pointer-events-none absolute -bottom-28 -left-24 h-56 w-56 rounded-full bg-emerald-400/15 blur-3xl dark:bg-emerald-500/12" />

      <div className="relative space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-foreground/65 dark:text-foreground/50">{t(locale, "statistics")}</p>
            <h2 className="mt-1.5 text-lg font-bold leading-tight tracking-tight text-foreground sm:text-xl">{t(locale, "statisticsMapTitle")}</h2>
            <p className="mt-2 text-xs leading-relaxed text-foreground/75 dark:text-foreground/60">{explanation}</p>
            <p className="mt-2 text-[11px] leading-relaxed text-foreground/65 dark:text-foreground/50">{t(locale, "countArgs", { pro: prosCount, con: consCount })}</p>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-foreground/60 dark:text-foreground/45">{t(locale, "statModeLabel")}</span>
              <div className="inline-flex rounded-full border border-black/10 p-0.5 dark:border-white/15">
                {(["relative", "absolute"] as const).map((m) => (
                  <button key={m} type="button" onClick={() => onStatModeChange(m)} className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${statMode === m ? "bg-emerald-600 text-white shadow-sm dark:bg-emerald-500" : "text-foreground/85 hover:bg-black/8 dark:text-foreground/70 dark:hover:bg-white/10"}`}>
                    {m === "relative" ? t(locale, "statModeRelative") : t(locale, "statModeAbsolute")}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className={`flex shrink-0 items-center gap-2 self-start rounded-full border-2 px-3.5 py-2 text-xs font-bold shadow-sm ${lean === "pro" ? "border-emerald-900/50 bg-emerald-700 text-white dark:border-emerald-400/35 dark:bg-emerald-600/22 dark:text-emerald-50 dark:shadow-[0_8px_24px_-8px_rgba(16,185,129,.45)]" : lean === "con" ? "border-rose-900/50 bg-rose-700 text-white dark:border-rose-400/35 dark:bg-rose-600/22 dark:text-rose-50 dark:shadow-[0_8px_24px_-8px_rgba(244,63,94,.4)]" : "border-zinc-600 bg-zinc-800 text-white dark:border-white/15 dark:bg-white/8 dark:text-foreground dark:shadow-none"}`}>
            <span className={`text-[10px] font-semibold uppercase tracking-wider ${lean === "pro" ? "text-emerald-50 dark:text-emerald-200/90" : lean === "con" ? "text-rose-50 dark:text-rose-200/90" : "text-zinc-200 dark:text-foreground/60"}`}>{t(locale, "direction")}</span>
            <span className="max-w-[200px] truncate sm:max-w-none">{dirLabel}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <StatMiniCard axis="pro" locale={locale} statMode={statMode} totals={totals} pctFmt={pctFmt} weightFmt={weightFmt} />
          <StatMiniCard axis="con" locale={locale} statMode={statMode} totals={totals} pctFmt={pctFmt} weightFmt={weightFmt} />
        </div>

        <div>
          <div className="flex h-5 w-full overflow-hidden rounded-full bg-black/10 ring-1 ring-black/5 dark:bg-white/10 dark:ring-white/10 sm:h-6" role="img" aria-label={barAriaLabel}>
            <div className="bg-gradient-to-b from-emerald-400 to-emerald-600 shadow-[inset_0_1px_0_rgba(255,255,255,.25)]" style={{ width: `${totals.all > 0 ? totals.proShare : 50}%` }} />
            <div className="bg-gradient-to-b from-rose-400 to-rose-600 shadow-[inset_0_1px_0_rgba(255,255,255,.2)]" style={{ width: `${totals.all > 0 ? totals.conShare : 50}%` }} />
          </div>
          {totals.all > 0 ? (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] tabular-nums text-foreground/80 dark:text-foreground/55">
              <span className="text-emerald-950 dark:text-emerald-300/90">{t(locale, "pctApproxPro", { pct: pctFmt.format(totals.proShare), w: weightFmt.format(totals.proTotal) })}</span>
              <span className="text-rose-950 dark:text-rose-300/90">{t(locale, "pctApproxCon", { pct: pctFmt.format(totals.conShare), w: weightFmt.format(totals.conTotal) })}</span>
            </div>
          ) : (
            <p className="mt-2.5 text-center text-[11px] text-foreground/65 dark:text-foreground/50">{t(locale, "barWillFollowPct")}</p>
          )}
        </div>

        <p className="border-t border-black/10 pt-4 text-center text-[10px] font-medium uppercase tracking-[0.28em] text-foreground/55 dark:border-white/10 dark:text-foreground/45">{t(locale, "shareFooterBadge")}</p>
      </div>
    </section>
  );
}

function StatMiniCard(props: { axis: "pro" | "con"; locale: Locale; statMode: StatDisplayMode; totals: Totals; pctFmt: Intl.NumberFormat; weightFmt: Intl.NumberFormat }) {
  const { axis, locale, statMode, totals, pctFmt, weightFmt } = props;
  const isPro = axis === "pro";
  const share = isPro ? totals.proShare : totals.conShare;
  const raw = isPro ? totals.proTotal : totals.conTotal;

  const shell = isPro ? "border border-emerald-600/35 bg-linear-to-b from-emerald-100/90 to-emerald-50/50 dark:border-emerald-500/25 dark:from-emerald-500/12 dark:to-emerald-950/20" : "border border-rose-600/35 bg-linear-to-b from-rose-100/90 to-rose-50/50 dark:border-rose-500/25 dark:from-rose-500/12 dark:to-rose-950/20";
  /** Light: hue sama dengan tombol Pro/Kontra (bg-emerald-600 / bg-rose-600). */
  const labelTone = isPro ? "text-emerald-600 dark:text-emerald-200" : "text-rose-600 dark:text-rose-200";
  const bigPct = isPro ? "text-emerald-600 dark:text-emerald-300" : "text-rose-600 dark:text-rose-300";
  const pctSuffix = isPro ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400";
  const bigWtClass = isPro ? "text-emerald-600 dark:text-emerald-200" : "text-rose-600 dark:text-rose-200";

  return (
    <div className={`flex aspect-square w-full flex-col items-center justify-center rounded-2xl border px-3 py-4 text-center shadow-sm sm:px-4 sm:py-5 ${shell}`}>
      {totals.all > 0 ? (
        statMode === "relative" ? (
          <div className="flex max-w-full flex-col items-center gap-1 sm:gap-1.5">
            <p className={`text-center text-xs font-bold uppercase tracking-[0.14em] sm:text-sm sm:tracking-[0.12em] ${labelTone}`}>{isPro ? t(locale, "proAxis") : t(locale, "contraAxis")}</p>
            <p className="flex items-baseline justify-center gap-1 tabular-nums leading-none">
              <span className={`text-[2.65rem] font-black tracking-tighter sm:text-4xl md:text-[2.85rem] ${bigPct}`}>{pctFmt.format(share)}</span>
              <span className={`text-[1.35rem] font-extrabold sm:text-2xl md:text-[1.65rem] ${pctSuffix}`}>{t(locale, "pctSymbol")}</span>
            </p>
          </div>
        ) : (
          <div className="flex max-w-full flex-col items-center gap-2 sm:gap-2.5">
            <p className={`text-center text-xs font-bold uppercase tracking-[0.14em] sm:text-sm sm:tracking-[0.12em] ${labelTone}`}>{isPro ? t(locale, "proAxis") : t(locale, "contraAxis")}</p>
            <p className="flex items-baseline justify-center tabular-nums leading-none">
              <span className={`text-[2.65rem] font-black tracking-tighter sm:text-4xl md:text-[2.85rem] ${bigWtClass}`}>{weightFmt.format(raw)}</span>
            </p>
            <p className={`text-xs font-medium tabular-nums sm:text-sm ${isPro ? "text-emerald-600 dark:text-foreground/60" : "text-rose-600 dark:text-foreground/60"}`}>
              ≈ {pctFmt.format(share)}
              {t(locale, "pctSymbol")}
            </p>
          </div>
        )
      ) : (
        <div className="flex max-w-full flex-col items-center gap-2 px-1">
          <p className={`text-center text-xs font-bold uppercase tracking-[0.14em] sm:text-sm ${labelTone}`}>{isPro ? t(locale, "proAxis") : t(locale, "contraAxis")}</p>
          <p className="text-3xl font-light text-foreground/25">{t(locale, "placeholderDash")}</p>
          <p className="max-w-[11rem] text-center text-[11px] leading-snug text-foreground/65 dark:text-foreground/50 sm:text-xs">{t(locale, "fillWeightsForPct")}</p>
        </div>
      )}
    </div>
  );
}
