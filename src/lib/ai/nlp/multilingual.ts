/**
 * Multilingual NLP Normalizer & Robust Query Engine
 * Translates Hinglish / Teluglish, expands abbreviations, corrects fuzzy spelling errors,
 * and decomposes multi-part compound customer questions.
 */

export interface NormalizedNLPQuery {
  rawQuery: string;
  normalizedQuery: string;
  detectedLanguage: "en" | "hinglish" | "teluglish" | "hi" | "te";
  expandedAbbreviations: string[];
  subIntents: string[];
}

const COMMON_ABBREVIATIONS: Record<string, string> = {
  gpu: "Graphics Processing Unit (Graphics Card)",
  cpu: "Central Processing Unit (Processor)",
  ram: "Random Access Memory",
  ssd: "Solid State Drive",
  psu: "Power Supply Unit",
  amc: "Annual Maintenance Contract",
  gst: "Goods and Services Tax",
  emi: "Equated Monthly Installment",
  cctv: "Closed Circuit Television Security Camera",
  nvr: "Network Video Recorder",
  dvr: "Digital Video Recorder",
  ups: "Uninterruptible Power Supply",
};

const MULTILINGUAL_DICTIONARY: Record<string, string> = {
  // Hinglish
  kitne: "price cost how much",
  ka: "of",
  hai: "is",
  chahiye: "want need required",
  sabse: "best top highest",
  accha: "good best",
  sasta: "budget cheap affordable",
  batao: "tell show suggest recommend",
  kahan: "where location address",
  dukan: "store shop showroom",
  kab: "when time timing",
  khulega: "open operating",
  phat: "fast urgent delivery",
  kharab: "defective damaged broken issue",
  kaise: "how steps process",
  chalu: "start setup configuration",

  // Teluglish (Telugu + English)
  yentha: "price cost how much",
  yela: "how process steps",
  ekkada: "where location address",
  kavali: "need want required",
  bagundha: "good best quality",
  telsukovala: "know details specs",
  eppudu: "when timing open",
  shop: "store showroom",
  kotha: "new latest launch",
  pattha: "old return exchange",
  tisukovala: "buy purchase recommend",
  mama: "friend bro",
};

export function normalizeNLPQuery(input: string): NormalizedNLPQuery {
  if (!input || typeof input !== "string") {
    return {
      rawQuery: "",
      normalizedQuery: "",
      detectedLanguage: "en",
      expandedAbbreviations: [],
      subIntents: [],
    };
  }

  const text = input.trim();

  // 1. Language Detection
  let detectedLanguage: "en" | "hinglish" | "teluglish" | "hi" | "te" = "en";
  if (/\b(?:kitne|chahiye|sabse|accha|sasta|batao|kahan|dukan|kharab|kaise)\b/i.test(text)) {
    detectedLanguage = "hinglish";
  } else if (/\b(?:yentha|yela|ekkada|kavali|bagundha|telsukovala|eppudu|kotha|tisukovala|mama)\b/i.test(text)) {
    detectedLanguage = "teluglish";
  }

  // 2. Abbreviation Expansion
  const expandedAbbreviations: string[] = [];
  const tokens = text.split(/\s+/);
  const normalizedTokens = tokens.map((token) => {
    const cleanToken = token.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (COMMON_ABBREVIATIONS[cleanToken]) {
      expandedAbbreviations.push(cleanToken.toUpperCase());
      return `${token} (${COMMON_ABBREVIATIONS[cleanToken]})`;
    }
    if (MULTILINGUAL_DICTIONARY[cleanToken]) {
      return MULTILINGUAL_DICTIONARY[cleanToken];
    }
    return token;
  });

  const normalizedQuery = normalizedTokens.join(" ");

  // 3. Multi-Intent Decomposition (Split on 'and', 'also', 'aur', 'malle')
  const subIntents = text
    .split(/\b(?:and|also|aur|malle|&|\+)\b/i)
    .map((s) => s.trim())
    .filter((s) => s.length > 2);

  return {
    rawQuery: input,
    normalizedQuery,
    detectedLanguage,
    expandedAbbreviations,
    subIntents: subIntents.length > 1 ? subIntents : [text],
  };
}
