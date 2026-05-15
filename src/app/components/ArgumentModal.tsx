"use client";

import { useEffect, type FormEvent } from "react";
import type { Locale } from "@/lib/ui-strings";
import { t } from "@/lib/ui-strings";
import { TAG_TO_STRING_KEY } from "@/lib/argument-tags";
import type { ArgumentTag, ProsConsItem } from "@/types/pros-cons";
import { ARGUMENT_TAGS, WEIGHT_MIN, WEIGHT_MAX, clampWeight, normalizeTag } from "@/types/pros-cons";

type ArgumentModalProps = {
  open: boolean;
  locale: Locale;
  accentBarClass: string;
  submitButtonClassName: string;
  items: ProsConsItem[];
  onClose: () => void;
  onAdd: (text: string, weight: number, tag?: ArgumentTag) => void;
  onUpdate: (id: string, patch: Partial<Pick<ProsConsItem, "text" | "weight" | "tag">>) => void;
  onRemove: (id: string) => void;
  side: "pro" | "con";
};

export function ArgumentModal({ open, locale, accentBarClass, submitButtonClassName, items, onClose, onAdd, onUpdate, onRemove, side }: ArgumentModalProps) {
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

  const title = side === "pro" ? t(locale, "modalProTitle") : t(locale, "modalConTitle");
  const subtitle = side === "pro" ? t(locale, "modalProSubtitle") : t(locale, "modalConSubtitle");

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <button type="button" className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" aria-label={t(locale, "closeOverlay")} onClick={onClose} />

      <div className="relative flex max-h-[88vh] w-full max-w-lg flex-col rounded-t-3xl bg-background shadow-[0_-8px_40px_rgba(0,0,0,.15)] outline-1 outline-black/5 dark:outline-white/10 sm:max-h-[82vh] sm:rounded-3xl sm:outline-2">
        <div className={`h-1 w-full ${accentBarClass}`} aria-hidden />

        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-black/10 bg-background/95 px-5 pb-4 pt-4 backdrop-blur dark:border-white/10 sm:px-6">
          <div className="min-w-0">
            <div className="mx-auto mb-3 h-1 w-12 rounded-full bg-black/15 dark:bg-white/20 sm:hidden" />
            <h2 id="modal-title" className="text-lg font-semibold leading-tight tracking-tight">
              {title}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-foreground/70">{subtitle}</p>
            <p className="mt-2 text-xs leading-relaxed text-foreground/55">{t(locale, "weightRangeHintLine")}</p>
          </div>
          <button type="button" onClick={onClose} className="min-h-11 min-w-11 shrink-0 rounded-xl border border-black/10 px-3 py-2.5 text-sm font-medium hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10">
            {t(locale, "modalClose")}
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6">
          <div className="mb-4 overflow-x-auto overflow-y-hidden rounded-2xl border border-black/10 dark:border-white/10">
            <table className="w-full min-w-[320px] border-collapse text-left text-sm">
              <thead className="bg-black/3 dark:bg-white/6">
                <tr className="text-[10px] uppercase tracking-wide text-foreground/55 sm:text-xs">
                  <th className="px-3 py-2.5 font-medium">{t(locale, "columnArgument")}</th>
                  <th className="min-w-[5.5rem] px-2 py-2.5 font-medium sm:min-w-[7rem]">{t(locale, "columnCategory")}</th>
                  <th className="w-[4.25rem] px-2 py-2.5 text-right font-medium">
                    {t(locale, "columnWeightShort")}
                    <span className="sr-only">{`( ${WEIGHT_MIN}–${WEIGHT_MAX})`}</span>
                  </th>
                  <th className="w-12 px-1 py-2.5" aria-label="aksi" />
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10 dark:divide-white/10">
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-3 py-10 text-center text-sm text-foreground/60">
                      {locale === "id" ? "Belum ada argumen. Tambahkan di bawah." : "No arguments yet. Add below."}
                    </td>
                  </tr>
                ) : (
                  items.map((row) => (
                    <tr key={row.id} className="align-top">
                      <td className="px-3 py-2">
                        <label className="sr-only">{t(locale, "columnArgument")}</label>
                        <textarea value={row.text} onChange={(e) => onUpdate(row.id, { text: e.target.value })} placeholder={t(locale, "placeholderArgument")} rows={2} className="min-h-11 w-full resize-none rounded-xl border border-black/15 bg-transparent px-3 py-2.5 text-sm leading-snug outline-none ring-offset-background focus:ring-2 focus:ring-emerald-500/40 dark:border-white/15" />
                      </td>
                      <td className="px-2 py-2">
                        <label className="sr-only">{t(locale, "columnCategory")}</label>
                        <select
                          value={row.tag ?? ""}
                          onChange={(e) => {
                            const v = e.target.value;
                            onUpdate(row.id, { tag: v === "" ? undefined : normalizeTag(v) });
                          }}
                          className="min-h-11 w-full rounded-xl border border-black/15 bg-background px-2 py-2.5 text-xs outline-none focus:ring-2 focus:ring-emerald-500/40 dark:border-white/15">
                          <option value="">{t(locale, "catNone")}</option>
                          {ARGUMENT_TAGS.map((tag) => (
                            <option key={tag} value={tag}>
                              {t(locale, TAG_TO_STRING_KEY[tag])}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-2 py-2 text-right">
                        <label className="sr-only">{t(locale, "columnWeightShort")}</label>
                        <input
                          inputMode="numeric"
                          type="number"
                          min={WEIGHT_MIN}
                          max={WEIGHT_MAX}
                          step={1}
                          value={clampWeight(row.weight)}
                          onChange={(e) => {
                            const v = e.target.valueAsNumber;
                            onUpdate(row.id, { weight: clampWeight(Number.isFinite(v) ? v : WEIGHT_MIN) });
                          }}
                          className="min-h-11 w-full rounded-xl border border-black/15 bg-transparent px-2 py-2.5 text-right text-sm tabular-nums outline-none focus:ring-2 focus:ring-emerald-500/40 dark:border-white/15"
                        />
                      </td>
                      <td className="px-1 py-2">
                        <button type="button" onClick={() => onRemove(row.id)} className="mx-auto grid min-h-11 min-w-11 place-items-center rounded-xl text-foreground/50 hover:bg-red-500/12 hover:text-red-600 dark:hover:text-red-400" aria-label={t(locale, "deleteArgument")}>
                          <span className="text-xl leading-none" aria-hidden>
                            ×
                          </span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <AddArgumentForm locale={locale} submitButtonClassName={submitButtonClassName} onAdd={onAdd} />
        </div>
      </div>
    </div>
  );
}

function AddArgumentForm({ locale, submitButtonClassName, onAdd }: Pick<ArgumentModalProps, "onAdd" | "submitButtonClassName" | "locale">) {
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const text = String(fd.get("arg-text") ?? "").trim();
    const raw = fd.get("arg-weight");
    const parsed = typeof raw === "string" ? parseFloat(raw.replace(",", ".")) : Number.NaN;
    const weight = clampWeight(Number.isFinite(parsed) ? parsed : WEIGHT_MIN);
    const tagRaw = String(fd.get("arg-tag") ?? "");
    const tag = tagRaw === "" ? undefined : normalizeTag(tagRaw);

    if (!text) {
      return;
    }

    onAdd(text, weight, tag);
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(10);
    }
    form.reset();
    const ta = form.querySelector<HTMLTextAreaElement>('textarea[name="arg-text"]');
    ta?.focus();
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-dashed border-black/20 bg-black/2 p-4 dark:border-white/20 dark:bg-white/4">
      <p className="mb-3 text-[10px] font-semibold uppercase tracking-wide text-foreground/55 sm:text-xs">{t(locale, "addNewArgument")}</p>
      <textarea name="arg-text" placeholder={t(locale, "placeholderTyped")} rows={2} className="mb-3 min-h-11 w-full resize-none rounded-2xl border border-black/15 bg-background px-3 py-3 text-base leading-snug outline-none focus:ring-2 focus:ring-emerald-500/40 dark:border-white/15" autoComplete="off" />
      <div className="mb-3 sm:max-w-xs">
        <label htmlFor="arg-tag-field" className="mb-1 block text-xs font-medium text-foreground/70">
          {t(locale, "columnCategory")}
        </label>
        <select id="arg-tag-field" name="arg-tag" className="min-h-11 w-full rounded-2xl border border-black/15 bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500/40 dark:border-white/15" defaultValue="">
          <option value="">{t(locale, "catNone")}</option>
          {ARGUMENT_TAGS.map((tag) => (
            <option key={tag} value={tag}>
              {t(locale, TAG_TO_STRING_KEY[tag])}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="sm:w-40">
          <label htmlFor="arg-weight-field" className="mb-1 block text-xs font-medium text-foreground/70">
            {t(locale, "columnWeightShort")} ({WEIGHT_MIN}–{WEIGHT_MAX})
          </label>
          <input id="arg-weight-field" name="arg-weight" inputMode="numeric" type="number" min={WEIGHT_MIN} max={WEIGHT_MAX} step={1} defaultValue={WEIGHT_MIN} className="min-h-11 w-full rounded-2xl border border-black/15 bg-background px-3 py-2.5 text-base tabular-nums outline-none focus:ring-2 focus:ring-emerald-500/40 dark:border-white/15" />
        </div>
        <button type="submit" className={`inline-flex min-h-12 flex-1 items-center justify-center rounded-2xl px-5 text-base font-semibold text-white shadow-sm ${submitButtonClassName}`}>
          {t(locale, "addButton")}
        </button>
      </div>
    </form>
  );
}
