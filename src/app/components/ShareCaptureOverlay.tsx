"use client";

import { useEffect } from "react";
import type { Locale } from "@/lib/ui-strings";
import { t } from "@/lib/ui-strings";

type Totals = {
  proTotal: number;
  conTotal: number;
  all: number;
  proShare: number;
  conShare: number;
};

type Lean = "pro" | "con" | "tie";

export function ShareCaptureOverlay(props: { open: boolean; onClose: () => void; locale: Locale; statement: string; totals: Totals; lean: Lean; statMode: "relative" | "absolute"; showWatermark: boolean; onWatermarkChange: (v: boolean) => void }) {
  const { open, onClose, locale, statement, totals, lean, statMode, showWatermark, onWatermarkChange } = props;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  const pctFmt = new Intl.NumberFormat(locale === "id" ? "id-ID" : "en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  });
  const weightFmt = new Intl.NumberFormat(locale === "id" ? "id-ID" : "en-US");

  const dirLabel = lean === "pro" ? t(locale, "towardPro") : lean === "con" ? t(locale, "towardCon") : t(locale, "balanced");

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-background" role="dialog" aria-modal="true" aria-labelledby="share-title">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_circle_at_50%_-20%,rgba(16,185,129,.2),transparent_55%),radial-gradient(800px_circle_at_100%_110%,rgba(244,63,94,.16),transparent_55%)] dark:bg-[radial-gradient(900px_circle_at_50%_-20%,rgba(16,185,129,.12),transparent_55%),radial-gradient(800px_circle_at_100%_110%,rgba(244,63,94,.1),transparent_55%)]" />

      <header className="relative z-10 flex items-center justify-between gap-2 border-b border-black/10 px-4 py-3 dark:border-white/10">
        <h2 id="share-title" className="text-sm font-bold">
          {t(locale, "shareScreen")}
        </h2>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <label className="flex cursor-pointer items-center gap-2 text-xs text-foreground/75">
            <input type="checkbox" className="size-4 rounded border-black/20 accent-emerald-600 dark:border-white/25" checked={showWatermark} onChange={(e) => onWatermarkChange(e.target.checked)} />
            {t(locale, "shareOverlayWatermark")}
          </label>
          <button type="button" onClick={onClose} className="rounded-xl border border-black/15 bg-background px-4 py-2.5 text-sm font-semibold hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10">
            {t(locale, "shareOverlayClose")}
          </button>
        </div>
      </header>

      <div className="relative z-10 mx-auto w-full max-w-lg flex-1 overflow-y-auto px-5 py-8">
        <div className="rounded-[1.75rem] border border-black/10 bg-background/90 p-6 shadow-xl outline-1 outline-black/5 dark:border-white/12 dark:bg-background/70 dark:outline-white/10 sm:p-8">
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-foreground/60 dark:text-foreground/45">{t(locale, "labelStatement")}</p>
          <p className="mt-4 whitespace-pre-wrap text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-3xl sm:leading-tight">{statement.trim()}</p>

          <div className="mt-8 flex justify-center">
            <span className={`rounded-full border-2 px-4 py-2 text-xs font-bold ${lean === "pro" ? "border-emerald-900/50 bg-emerald-700 text-white dark:border-emerald-400/30 dark:bg-emerald-600/22 dark:text-emerald-50" : lean === "con" ? "border-rose-900/50 bg-rose-700 text-white dark:border-rose-400/30 dark:bg-rose-600/22 dark:text-rose-50" : "border-zinc-600 bg-zinc-800 text-white dark:border-white/15 dark:bg-white/8 dark:text-foreground"}`}>{dirLabel}</span>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4">
            <ShareBigStat axis="pro" locale={locale} statMode={statMode} totals={totals} pctFmt={pctFmt} weightFmt={weightFmt} />
            <ShareBigStat axis="con" locale={locale} statMode={statMode} totals={totals} pctFmt={pctFmt} weightFmt={weightFmt} />
          </div>

          <div className="mt-8">
            <div className="flex h-7 w-full overflow-hidden rounded-full bg-black/10 ring-1 ring-black/5 dark:bg-white/10 dark:ring-white/10">
              <div className="bg-gradient-to-b from-emerald-400 to-emerald-600" style={{ width: `${totals.all > 0 ? totals.proShare : 50}%` }} />
              <div className="bg-gradient-to-b from-rose-400 to-rose-600" style={{ width: `${totals.all > 0 ? totals.conShare : 50}%` }} />
            </div>
            {totals.all > 0 ? (
              <div className="mt-3 space-y-1 text-center text-sm tabular-nums">
                <p className="font-medium text-emerald-950 dark:text-emerald-300/90">{t(locale, "pctApproxPro", { pct: pctFmt.format(totals.proShare), w: weightFmt.format(totals.proTotal) })}</p>
                <p className="font-medium text-rose-950 dark:text-rose-300/90">{t(locale, "pctApproxCon", { pct: pctFmt.format(totals.conShare), w: weightFmt.format(totals.conTotal) })}</p>
              </div>
            ) : null}
          </div>

          {showWatermark ? <p className="mt-10 border-t border-black/10 pt-6 text-center text-[10px] font-semibold uppercase tracking-[0.35em] text-foreground/55 dark:border-white/10 dark:text-foreground/45">{t(locale, "shareOverlayWatermarkStatic")}</p> : null}
        </div>
      </div>
    </div>
  );
}

function ShareBigStat(props: { axis: "pro" | "con"; locale: Locale; statMode: "relative" | "absolute"; totals: Totals; pctFmt: Intl.NumberFormat; weightFmt: Intl.NumberFormat }) {
  const { axis, locale, statMode, totals, pctFmt, weightFmt } = props;
  const isPro = axis === "pro";
  const share = isPro ? totals.proShare : totals.conShare;
  const raw = isPro ? totals.proTotal : totals.conTotal;
  const shell = isPro ? "border border-emerald-600/35 bg-linear-to-b from-emerald-100/90 to-emerald-50/50 dark:border-emerald-500/30 dark:from-emerald-500/16 dark:to-emerald-500/5" : "border border-rose-600/35 bg-linear-to-b from-rose-100/90 to-rose-50/50 dark:border-rose-500/30 dark:from-rose-500/16 dark:to-rose-500/5";

  const labelClass = isPro ? "text-emerald-600 dark:text-emerald-200" : "text-rose-600 dark:text-rose-200";
  const numClass = isPro ? "text-emerald-600 dark:text-emerald-300" : "text-rose-600 dark:text-rose-300";
  const pctClass = isPro ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400";

  return (
    <div className={`flex aspect-square w-full flex-col items-center justify-center rounded-2xl border p-3 text-center sm:p-4 ${shell}`}>
      {totals.all > 0 ? (
        statMode === "relative" ? (
          <div className="flex max-w-full flex-col items-center gap-1 sm:gap-1.5">
            <p className={`text-center text-[10px] font-bold uppercase tracking-[0.14em] sm:text-xs sm:tracking-[0.12em] ${labelClass}`}>{isPro ? t(locale, "proAxis") : t(locale, "contraAxis")}</p>
            <p className="flex items-baseline justify-center gap-1 tabular-nums leading-none">
              <span className={`text-[2.75rem] font-black tracking-tighter sm:text-4xl sm:leading-none ${numClass}`}>{pctFmt.format(share)}</span>
              <span className={`text-[1.35rem] font-extrabold sm:text-2xl ${pctClass}`}>{t(locale, "pctSymbol")}</span>
            </p>
          </div>
        ) : (
          <div className="flex max-w-full flex-col items-center gap-2">
            <p className={`text-center text-[10px] font-bold uppercase tracking-[0.14em] sm:text-xs ${labelClass}`}>{isPro ? t(locale, "proAxis") : t(locale, "contraAxis")}</p>
            <p className={`text-[2.75rem] font-black leading-none tabular-nums sm:text-4xl ${numClass}`}>{weightFmt.format(raw)}</p>
            <p className={`text-xs font-medium tabular-nums sm:text-sm ${isPro ? "text-emerald-600 dark:text-foreground/60" : "text-rose-600 dark:text-foreground/60"}`}>
              ≈ {pctFmt.format(share)}
              {t(locale, "pctSymbol")}
            </p>
          </div>
        )
      ) : (
        <div className="flex flex-col items-center gap-2">
          <p className={`text-center text-[10px] font-bold uppercase tracking-[0.14em] sm:text-xs ${labelClass}`}>{isPro ? t(locale, "proAxis") : t(locale, "contraAxis")}</p>
          <p className="text-3xl font-light text-foreground/30 dark:text-foreground/25">{t(locale, "placeholderDash")}</p>
        </div>
      )}
    </div>
  );
}
