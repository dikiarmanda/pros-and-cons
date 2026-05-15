export const ARGUMENT_TAGS = ["biaya", "risiko", "waktu", "emosi", "lainnya"] as const;
export type ArgumentTag = (typeof ARGUMENT_TAGS)[number];

export type ProsConsItem = {
  id: string;
  text: string;
  weight: number;
  /** Tag kategori untuk pola keputusan (opsional). */
  tag?: ArgumentTag | "";
};

/** Batas bobot satu argumen (seluruh input memakai integer dalam rentang ini). */
export const WEIGHT_MIN = 1;
export const WEIGHT_MAX = 100;

export function clampWeight(raw: unknown): number {
  const n = typeof raw === "number" ? raw : typeof raw === "string" ? Number.parseFloat(raw.replace(",", ".")) : Number.NaN;
  if (!Number.isFinite(n)) return WEIGHT_MIN;
  return Math.min(WEIGHT_MAX, Math.max(WEIGHT_MIN, Math.round(n)));
}

export function normalizeTag(raw: unknown): ArgumentTag | undefined {
  if (raw == null || raw === "") return undefined;
  const s = String(raw);
  return (ARGUMENT_TAGS as readonly string[]).includes(s) ? (s as ArgumentTag) : undefined;
}

export function generateId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
