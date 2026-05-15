import type { ArgumentTag } from "@/types/pros-cons";
import { type Locale, type StringKeyId, t } from "./ui-strings";

export const TAG_TO_STRING_KEY: Record<ArgumentTag, StringKeyId> = {
  biaya: "catBiaya",
  risiko: "catRisiko",
  waktu: "catWaktu",
  emosi: "catEmosi",
  lainnya: "catLainnya",
};

export function argumentCategoryLabel(locale: Locale, tag: ArgumentTag): string {
  return t(locale, TAG_TO_STRING_KEY[tag]);
}
