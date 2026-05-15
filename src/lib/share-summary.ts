import { clampWeight, type ProsConsItem } from "@/types/pros-cons";
import { argumentCategoryLabel } from "./argument-tags";
import type { Locale } from "./ui-strings";

export type ShareSpotlight = { kind: "pro"; item: ProsConsItem } | { kind: "con"; item: ProsConsItem } | { kind: "tie"; pro: ProsConsItem | null; con: ProsConsItem | null } | null;

export type TieBreakLine = { kind: "no_args" } | { kind: "balanced_peaks"; proPeak: ProsConsItem; conPeak: ProsConsItem } | { kind: "peak_wins"; side: "pro" | "con"; proPeak: ProsConsItem; conPeak: ProsConsItem };

function fmtPct(locale: Locale, n: number): string {
  return new Intl.NumberFormat(locale === "id" ? "id-ID" : "en-US", {
    maximumFractionDigits: 1,
    minimumFractionDigits: 0,
  }).format(n);
}

function fmtWt(locale: Locale, n: number): string {
  return new Intl.NumberFormat(locale === "id" ? "id-ID" : "en-US").format(n);
}

function formatItem(locale: Locale, item: ProsConsItem): string {
  const base = item.text.trim().replace(/\s+/g, " ");
  if (!item.tag) return base;
  const tg = argumentCategoryLabel(locale, item.tag);
  return `[${tg}] ${base}`;
}

export function buildShareSummary(options: { locale: Locale; statement: string; totals: { proTotal: number; conTotal: number; all: number; proShare: number; conShare: number }; spotlight: ShareSpotlight; tieBreak: TieBreakLine | null }): string {
  const { locale, statement, totals, spotlight, tieBreak } = options;
  const stm = statement.trim();
  const isId = locale === "id";
  const { proShare, conShare, proTotal, conTotal, all } = totals;

  const title = isId ? "--- Ringkasan Pro & Kontra ---" : "--- Pro & Con snapshot ---";
  const lblStm = isId ? "Pernyataan:" : "Statement:";
  let out = `${title}\n\n${lblStm}\n${stm}\n\n`;

  if (all <= 0) {
    out += `${isId ? "Belum ada bobot." : "No weights yet."}\n`;
  } else {
    out += `${isId ? "Proporsi dari total bobot" : "Share of combined weight"}: ${fmtPct(locale, proShare)}% pro · ${fmtPct(locale, conShare)}% ${isId ? "kontra" : "con"}\n`;
    out += `${isId ? "Bobot mentah" : "Raw weights"}: pro ${fmtWt(locale, proTotal)} vs ${isId ? "kontra" : "con"} ${fmtWt(locale, conTotal)} (${isId ? "gabungan" : "combined"} ${fmtWt(locale, all)})\n\n`;
  }

  if (spotlight && all > 0) {
    if (spotlight.kind === "pro") {
      const it = spotlight.item;
      out += `${isId ? "Pro terkuat" : "Strongest pro"} (${fmtWt(locale, clampWeight(it.weight))}): ${formatItem(locale, it)}\n`;
    } else if (spotlight.kind === "con") {
      const it = spotlight.item;
      out += `${isId ? "Kontra terkuat" : "Strongest con"} (${fmtWt(locale, clampWeight(it.weight))}): ${formatItem(locale, it)}\n`;
    } else if (spotlight.kind === "tie") {
      out += `${isId ? "[Total seimbang] Argumen puncak:" : "[Tied totals] Peak arguments:"}\n`;
      if (spotlight.pro) {
        out += `• Pro (${fmtWt(locale, clampWeight(spotlight.pro.weight))}): ${formatItem(locale, spotlight.pro)}\n`;
      }
      if (spotlight.con) {
        out += `• ${isId ? "Kontra" : "Con"} (${fmtWt(locale, clampWeight(spotlight.con.weight))}): ${formatItem(locale, spotlight.con)}\n`;
      }
    }
  }

  if (tieBreak && all > 0) {
    if (tieBreak.kind === "balanced_peaks") {
      const w = clampWeight(tieBreak.proPeak.weight);
      out += `\n${isId ? "[Pecahan seri] Total sama; bobot argumen puncak juga sama (" + w + ")." : "[Tie-break] Same totals; peak weights also tied (" + w + ")."}\n`;
    } else if (tieBreak.kind === "peak_wins") {
      const wp = clampWeight(tieBreak.proPeak.weight);
      const wc = clampWeight(tieBreak.conPeak.weight);
      const who = tieBreak.side === "pro" ? (isId ? "Pro" : "Pro") : isId ? "Kontra" : "Con";
      out += `\n${isId ? "[Pecahan seri] Bandingkan argumen terkuat → condong ke" : "[Tie-break] Peak-arg leans"} ${who} (${fmtWt(locale, tieBreak.side === "pro" ? wp : wc)} vs ${fmtWt(locale, tieBreak.side === "pro" ? wc : wp)}).\n`;
    }
  }

  out += `\n— ${isId ? "Dibuat dengan Pro & Kontra" : "Made with Pro & Con"}`;
  return out.trim();
}
