import { CURRENCIES } from "@/lib/schemas";

const KNOWN = new Set<string>(CURRENCIES);

const totalLine =
  /\b(grand\s+total|amount\s+due|balance\s+due|total\s+due|net\s+amount|amount\s+paid|total|to\s+pay|nett)\b/i;

const ISO_CODES = CURRENCIES.join("|");

function tokenPattern() {
  return new RegExp(
    String.raw`(?<![A-Za-z])(?:sri\s+lankan?\s+rupees?|indian\s+rupees?|us\s+dollars?|australian\s+dollars?|canadian\s+dollars?|singapore\s+dollars?|new\s+zealand\s+dollars?|hong\s+kong\s+dollars?|swiss\s+francs?|british\s+pounds?|pound\s+sterling|japanese\s+yen|chinese\s+yuan|korean\s+won|thai\s+baht|turkish\s+lira|russian\s+rubles?|vietnamese\s+dong|philippine\s+pesos?)(?![A-Za-z])|US\$|NZ\$|HK\$|A\$|C\$|S\$|(?<![A-Za-z])(?:${ISO_CODES})(?![A-Za-z])|(?<![A-Za-z])DOLLARS?(?![A-Za-z])|€|(?<![A-Za-z])EUR(?:O(?:S)?|S)?(?![A-Za-z])|£|(?<![A-Za-z])POUNDS?(?![A-Za-z])|(?<![A-Za-z])STERLING(?![A-Za-z])|¥|￥|(?<![A-Za-z])YEN(?![A-Za-z])|(?<![A-Za-z])YUAN(?![A-Za-z])|(?<![A-Za-z])RMB(?![A-Za-z])|(?<![A-Za-z])RENMINBI(?![A-Za-z])|(?<![A-Za-z])FRANCS?(?![A-Za-z])|₩|(?<![A-Za-z])WON(?![A-Za-z])|฿|(?<![A-Za-z])BAHT(?![A-Za-z])|₺|(?<![A-Za-z])LIRA(?![A-Za-z])|₽|(?<![A-Za-z])RUBLES?(?![A-Za-z])|(?<![A-Za-z])ROUBLES?(?![A-Za-z])|₴|(?<![A-Za-z])HRYVNIA(?![A-Za-z])|₦|(?<![A-Za-z])NAIRA(?![A-Za-z])|₱|₫|(?<![A-Za-z])DONG(?![A-Za-z])|₪|(?<![A-Za-z])SHEKELS?(?![A-Za-z])|රු\.?|₹|(?<![A-Za-z])SLR(?![A-Za-z])|(?<![A-Za-z])Rs\.?(?![A-Za-z])|(?<![A-Za-z])Rupees?(?![A-Za-z])|(?<![A-Za-z])\$(?=\s*\d)`,
    "gi"
  );
}

type Hit = {
  code: string;
  onTotal: boolean;
  inParentheses: boolean;
  explicit: boolean;
};

function known(currency?: string | null) {
  const code = (currency ?? "").trim().toUpperCase();
  return KNOWN.has(code) ? code : "";
}

function same(a?: string | null, b?: string | null) {
  return (a ?? "").toUpperCase() === (b ?? "").toUpperCase();
}

function normalizeToken(token: string) {
  return token.trim().replace(/\.$/, "").replace(/\s+/g, " ").toUpperCase();
}

function explicitToken(token: string) {
  const value = normalizeToken(token);
  return value !== "RS" && value !== "RUPEE" && value !== "RUPEES" && value !== "$";
}

function codeFor(token: string) {
  switch (normalizeToken(token)) {
    case "US$":
    case "USD":
    case "US DOLLAR":
    case "US DOLLARS":
    case "DOLLAR":
    case "DOLLARS":
    case "$":
      return "USD";
    case "A$":
    case "AUD":
    case "AUSTRALIAN DOLLAR":
    case "AUSTRALIAN DOLLARS":
      return "AUD";
    case "C$":
    case "CAD":
    case "CANADIAN DOLLAR":
    case "CANADIAN DOLLARS":
      return "CAD";
    case "S$":
    case "SGD":
    case "SINGAPORE DOLLAR":
    case "SINGAPORE DOLLARS":
      return "SGD";
    case "NZ$":
    case "NZD":
    case "NEW ZEALAND DOLLAR":
    case "NEW ZEALAND DOLLARS":
      return "NZD";
    case "HK$":
    case "HKD":
    case "HONG KONG DOLLAR":
    case "HONG KONG DOLLARS":
      return "HKD";
    case "€":
    case "EUR":
    case "EURO":
    case "EUROS":
      return "EUR";
    case "£":
    case "GBP":
    case "POUND":
    case "POUNDS":
    case "STERLING":
    case "BRITISH POUND":
    case "BRITISH POUNDS":
    case "POUND STERLING":
      return "GBP";
    case "¥":
    case "￥":
    case "JPY":
    case "YEN":
    case "JAPANESE YEN":
      return "JPY";
    case "CNY":
    case "RMB":
    case "YUAN":
    case "RENMINBI":
    case "CHINESE YUAN":
      return "CNY";
    case "CHF":
    case "FRANC":
    case "FRANCS":
    case "SWISS FRANC":
    case "SWISS FRANCS":
      return "CHF";
    case "LKR":
    case "SLR":
    case "රු":
    case "SRI LANKA RUPEE":
    case "SRI LANKA RUPEES":
    case "SRI LANKAN RUPEE":
    case "SRI LANKAN RUPEES":
    case "RS":
    case "RUPEE":
    case "RUPEES":
      return "LKR";
    case "₹":
    case "INR":
    case "INDIAN RUPEE":
    case "INDIAN RUPEES":
      return "INR";
    case "₩":
    case "KRW":
    case "WON":
    case "KOREAN WON":
      return "KRW";
    case "฿":
    case "THB":
    case "BAHT":
    case "THAI BAHT":
      return "THB";
    case "₺":
    case "TRY":
    case "LIRA":
    case "TURKISH LIRA":
      return "TRY";
    case "₽":
    case "RUB":
    case "RUBLE":
    case "ROUBLE":
    case "RUSSIAN RUBLE":
      return "RUB";
    case "₴":
    case "UAH":
    case "HRYVNIA":
      return "UAH";
    case "₦":
    case "NGN":
    case "NAIRA":
      return "NGN";
    case "₱":
    case "PHP":
    case "PHILIPPINE PESO":
    case "PHILIPPINE PESOS":
      return "PHP";
    case "₫":
    case "VND":
    case "DONG":
    case "VIETNAMESE DONG":
      return "VND";
    case "₪":
    case "ILS":
    case "SHEKEL":
    case "SHEKELS":
      return "ILS";
    default: {
      const code = normalizeToken(token);
      return KNOWN.has(code) ? code : null;
    }
  }
}

function inParentheses(line: string, index: number) {
  const open = line.lastIndexOf("(", index);
  if (open < 0) return false;
  const close = line.indexOf(")", index);
  return close > index;
}

function collect(ocrText?: string | null): Hit[] {
  if (!ocrText?.trim()) return [];
  const hits: Hit[] = [];
  for (const rawLine of ocrText.replaceAll("\u00A0", " ").split("\n")) {
    const line = rawLine.trim();
    if (!line) continue;
    const onTotal = totalLine.test(line);
    const tokens = tokenPattern();
    for (const match of line.matchAll(tokens)) {
      const code = codeFor(match[0]);
      if (!code) continue;
      hits.push({
        code,
        onTotal,
        inParentheses: inParentheses(line, match.index ?? 0),
        explicit: explicitToken(match[0]),
      });
    }
  }
  return hits;
}

function distinct(hits: Hit[]) {
  const codes: string[] = [];
  for (const hit of hits) {
    if (!codes.includes(hit.code)) codes.push(hit.code);
  }
  return codes;
}

function one(hits: Hit[]) {
  const codes = distinct(hits);
  if (codes.length !== 1) return null;
  return codes[0];
}

/** True when the text names a currency, even if more than one code appears. */
export function mentionsCurrency(ocrText?: string | null) {
  return collect(ocrText).length > 0;
}

/** Currency printed on the receipt, or null when it is ambiguous. */
export function detectReceiptCurrency(ocrText?: string | null) {
  const hits = collect(ocrText);
  if (hits.length === 0) return null;
  const explicitInr = hits.some((h) => h.code === "INR" && h.explicit);
  const explicitLkr = hits.some((h) => h.code === "LKR" && h.explicit);
  const filtered = hits.filter((h) => {
    if (explicitInr && h.code === "LKR" && !h.explicit) return false;
    if (explicitLkr && h.code === "INR" && !h.explicit) return false;
    return true;
  });
  return (
    one(filtered.filter((h) => h.onTotal && !h.inParentheses)) ??
    one(filtered.filter((h) => !h.inParentheses)) ??
    one(filtered.filter((h) => h.onTotal)) ??
    one(filtered)
  );
}

function filteredHits(ocrText?: string | null) {
  const hits = collect(ocrText);
  const explicitInr = hits.some((h) => h.code === "INR" && h.explicit);
  const explicitLkr = hits.some((h) => h.code === "LKR" && h.explicit);
  return hits.filter((h) => {
    if (explicitInr && h.code === "LKR" && !h.explicit) return false;
    if (explicitLkr && h.code === "INR" && !h.explicit) return false;
    return true;
  });
}

function explicitOnTotal(hits: Hit[], code: string) {
  return (
    code.length > 0 &&
    hits.some(
      (h) => h.onTotal && !h.inParentheses && h.explicit && same(h.code, code)
    )
  );
}

function singleExplicit(hits: Hit[]) {
  const codes: string[] = [];
  for (const hit of hits) {
    if (hit.inParentheses || !hit.explicit) continue;
    if (!codes.includes(hit.code)) codes.push(hit.code);
  }
  return codes.length === 1 ? codes[0] : null;
}

export function resolveReceiptCurrency(
  modelCurrency: string | null | undefined,
  ocrText: string | null | undefined,
  targetCurrency: string
) {
  const model = known(modelCurrency);
  const target = known(targetCurrency);
  const hits = filteredHits(ocrText);

  if (explicitOnTotal(hits, target)) {
    const foreignOnTotal = singleExplicit(
      hits.filter((h) => h.onTotal && !same(h.code, target))
    );
    return foreignOnTotal ?? target;
  }

  const foreign = singleExplicit(hits.filter((h) => !same(h.code, target)));
  if (foreign) return foreign;
  if (model && !same(model, target)) return model;

  const detected = detectReceiptCurrency(ocrText);
  if (detected) return detected;
  if (model) return model;
  return target || "USD";
}

export type MoneyExtraction = {
  amount: number;
  currency?: string | null;
  source_amount?: number | null;
  source_currency?: string | null;
  exchange_rate?: number | null;
  conversion_warning?: string | null;
};

export type ReceiptMoney = {
  sourceAmount: number;
  sourceCurrency: string;
  amountCurrency: string;
  rate: number | null;
  warning: string | null;
};

/** Money shown on Check & Save. Keeps a live conversion the API already did. */
export function receiptMoneyFrom(
  receipt: MoneyExtraction,
  ocrText: string | null | undefined,
  accountCurrency: string
): ReceiptMoney {
  const target = known(accountCurrency) || "USD";
  const rate =
    receipt.exchange_rate != null &&
    Number.isFinite(receipt.exchange_rate) &&
    receipt.exchange_rate > 0
      ? receipt.exchange_rate
      : null;
  const sourceAmount =
    receipt.source_amount != null && Number.isFinite(receipt.source_amount)
      ? receipt.source_amount
      : receipt.amount;

  if (receipt.source_currency && rate && same(receipt.currency, target)) {
    return {
      sourceAmount,
      sourceCurrency: receipt.source_currency.toUpperCase(),
      amountCurrency: target,
      rate,
      warning: null,
    };
  }

  const printed = resolveReceiptCurrency(receipt.currency, ocrText, target);
  return {
    sourceAmount,
    sourceCurrency: printed,
    amountCurrency: printed,
    rate: null,
    warning: receipt.conversion_warning?.trim() || null,
  };
}
