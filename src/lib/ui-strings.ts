/** Label UI bilingual (tidak menyentuh teks pengguna seperti pernyataan/argumen). */
export type Locale = "id" | "en";

const M = {
  id: {
    heroTagline: "Analisis Pro & Kontra",
    heroTitle: "Bobot argumen, bukan opini.",
    reset: "Reset",

    onboardingTitle: "Mulai dengan pernyataan",
    onboardingLead: "Tulis satu kalimat yang ingin kamu nilai. Setelah itu, kamu bisa menambahkan argumen pro/kontra beserta bobotnya.",
    labelStatement: "Pernyataan",
    continueAnalysis: "Lanjut ke analisis",
    tipWeights: `Tip: setiap bobot argumen bernilai bilangan bulat 1–100; semakin besar, semakin "kuat" argumen itu menurutmu.`,

    changeStatement: "Ubah pernyataan",

    statistics: "Statistik",
    statisticsMapTitle: "Peta bobot Pro vs Kontra",
    statisticsRelativeExplanation: "Proporsi % dihitung dari total bobot pro + kontra (berjumlah 100% saat kedua sisi punya bobot).",
    statisticsAbsoluteExplanation: "Berat visual menonjolkan bobot mentah tiap sisi (totalnya tidak dibatasi menjadi 100). Persentase proporsi tetap ditampilkan di bagian kecil sebagai konteks.",

    countArgs: "{pro} argumen pro · {con} argumen kontra",
    combinedTotal: "total gabungan {n}",

    direction: "Arah",
    towardPro: "Mengarah ke Pro",
    towardCon: "Mengarah ke Kontra",
    balanced: "Seimbang",

    proAxis: "Pro",
    contraAxis: "Kontra",

    fillWeightsForPct: "Isi bobot untuk melihat %",
    placeholderDash: "—",
    portionOfTotal: "bagian dari total",
    rawWeightLabel: "Bobot",
    pctSymbol: "%",

    barAriaNoData: "Belum ada data bobot.",
    barWillFollowPct: "Bar ini akan mengikuti persentase begitu ada bobot.",

    pctApproxPro: "Pro ~ {pct}% · bobot {w}",
    pctApproxCon: "Kontra ~ {pct}% · bobot {w}",

    shareFooterBadge: "Pro & Kontra · ringkasan bobot",

    statModeLabel: "Tampilan",
    statModeRelative: "Proporsi %",
    statModeAbsolute: "Bobot mentah",

    spotlightTitle: "Sorotan argumen",
    spotlightLead: `Yang paling "berat" di sisi dominan`,
    spotlightEmptyAll: "Tambahkan argumen pro/kontra dulu—nanti argumen terkuat akan muncul otomatis mengikuti arah statistik.",
    spotlightTiedLead: "Skor total seimbang. Berikut argumen terkuat dari masing-masing sisi:",
    strongestProTag: "Pro terkuat",
    strongestConTag: "Kontra terkuat",
    strongestProFull: "Argumen pro terkuat",
    strongestConFull: "Argumen kontra terkuat",
    weightLabel: "Bobot",
    spotlightNoDominantSide: "Belum ada argumen di sisi dominan. Buka modal Pro/Kontra untuk menambahkan poin.",

    tieBreakerTitle: "Pecahan seri (total sama)",
    tieBreakerNoArgs: "Tambahkan argumen di kedua sisi untuk bisa membandingkan argumen puncak.",
    tieBreakBalanced: "Total bobot sama; argumen puncak pro dan kontra juga setara (bobot {w}).",
    tieBreakPeak: "Total bobot sama; pecahan seri memakai argumen terkuat → condong ke {side} ({w} vs {o}).",

    copySummary: "Salin ringkasan",
    copied: "Disalin!",
    shareScreen: "Mode bagikan",

    localeLabel: "Bahasa",

    themeLabel: "Tema",
    themeLight: "Terang",
    themeDark: "Gelap",
    themeSystem: "Sistem",

    shareOverlayClose: "Tutup",
    shareOverlayWatermark: "Tampilkan watermark",
    shareOverlayWatermarkStatic: "prokontra.app",

    btnProManage: "Pro",
    btnConManage: "Kontra",

    modalProTitle: "Argumen Pro",
    modalProSubtitle: "Tambahkan poin yang mendukung pernyataanmu, lalu beri bobot.",
    modalConTitle: "Argumen Kontra",
    modalConSubtitle: "Tambahkan risiko, biaya, atau hal yang membuat pernyataan sulit dibenarkan.",

    columnArgument: "Argumen",
    columnCategory: "Kategori",
    columnWeightShort: "Bobot",
    addNewArgument: "Tambah argumen baru",
    addButton: "Tambahkan",

    placeholderArgument: "Contoh poin pendukung / penolak…",
    placeholderTyped: "Tulis argumen…",

    modalClose: "Tutup",
    deleteArgument: "Hapus argumen",
    closeOverlay: "Tutup overlay",

    weightRangeHintLine: `Bobot per argumen dibatasi 1–100 (bilangan bulat).`,

    catBiaya: "Biaya",
    catRisiko: "Risiko",
    catWaktu: "Waktu",
    catEmosi: "Emosi",
    catLainnya: "Lainnya",
    catNone: "(tanpa)",
  },
  en: {
    heroTagline: "Pro & Cons analysis",
    heroTitle: "Weight arguments, not vibes.",
    reset: "Reset",

    onboardingTitle: "Start with a statement",
    onboardingLead: "Write one sentence you want to evaluate. Then add pro/con arguments with weights.",
    labelStatement: "Statement",
    continueAnalysis: "Continue",
    tipWeights: "Tip: each argument weight is an integer 1–100; higher means stronger for you.",

    changeStatement: "Edit statement",

    statistics: "Statistics",
    statisticsMapTitle: "Pro vs con weight map",
    statisticsRelativeExplanation: "Percentages split total pro + con weight (sums to ~100% when both sides have weight).",
    statisticsAbsoluteExplanation: "Weights emphasize raw totals (they are not capped to sum to 100). Small percentages are shown for proportional context.",

    countArgs: "{pro} pro args · {con} con args",
    combinedTotal: "combined total {n}",

    direction: "Direction",
    towardPro: "Toward pros",
    towardCon: "Toward cons",
    balanced: "Balanced",

    proAxis: "Pro",
    contraAxis: "Con",

    fillWeightsForPct: "Add weights to see %",
    placeholderDash: "—",
    portionOfTotal: "of combined total",
    rawWeightLabel: "Weight",
    pctSymbol: "%",

    barAriaNoData: "No weight data yet.",
    barWillFollowPct: "The bar fills once you add weights.",

    pctApproxPro: "Pro ~ {pct}% · weight {w}",
    pctApproxCon: "Con ~ {pct}% · weight {w}",

    shareFooterBadge: "Pro & Con · weight summary",

    statModeLabel: "View",
    statModeRelative: "Share %",
    statModeAbsolute: "Raw totals",

    spotlightTitle: "Argument spotlight",
    spotlightLead: "Heaviest argument on the leading side",
    spotlightEmptyAll: "Add pro/con arguments first—the strongest lines follow the statistics.",
    spotlightTiedLead: "Totals are tied. Strongest arguments on each side:",
    strongestProTag: "Strongest pro",
    strongestConTag: "Strongest con",
    strongestProFull: "Strongest pro argument",
    strongestConFull: "Strongest con argument",
    weightLabel: "Weight",
    spotlightNoDominantSide: "Nothing on the leading side yet. Open Pro / Con to add points.",

    tieBreakerTitle: "Tie-break (same totals)",
    tieBreakerNoArgs: "Add arguments on both sides to compare peak weights.",
    tieBreakBalanced: "Same totals; peak pro and con arguments are tied (weight {w}).",
    tieBreakPeak: "Same totals; peak-arg tie-break leans {side} ({w} vs {o}).",

    copySummary: "Copy summary",
    copied: "Copied!",
    shareScreen: "Share view",

    localeLabel: "Language",

    themeLabel: "Theme",
    themeLight: "Light",
    themeDark: "Dark",
    themeSystem: "System",

    shareOverlayClose: "Close",
    shareOverlayWatermark: "Show watermark",
    shareOverlayWatermarkStatic: "prokontra",

    btnProManage: "Pro",
    btnConManage: "Con",

    modalProTitle: "Pro arguments",
    modalProSubtitle: "Supporting points with weights.",
    modalConTitle: "Con arguments",
    modalConSubtitle: "Costs, risks, or counterpoints with weights.",

    columnArgument: "Argument",
    columnCategory: "Tag",
    columnWeightShort: "Wt.",
    addNewArgument: "Add argument",
    addButton: "Add",

    placeholderArgument: "Example supporting / opposing point…",
    placeholderTyped: "Write argument…",

    modalClose: "Close",
    deleteArgument: "Remove argument",
    closeOverlay: "Close backdrop",

    weightRangeHintLine: "Weights are integers from 1 to 100.",

    catBiaya: "Cost",
    catRisiko: "Risk",
    catWaktu: "Time",
    catEmosi: "Emotion",
    catLainnya: "Other",
    catNone: "(none)",
  },
} as const;

export type StringKeyId = keyof (typeof M)["id"];

/** Interpolasi sederhana: {nama} dalam string. */
export function t(locale: Locale, key: StringKeyId, vars?: Record<string, string | number>): string {
  let s = M[locale][key] as string;
  if (vars) {
    for (const [vk, vv] of Object.entries(vars)) {
      s = s.replaceAll(`{${vk}}`, String(vv));
    }
  }
  return s;
}
