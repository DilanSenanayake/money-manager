import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Preferred locales for currency formatting when the UI locale is not set. */
const CURRENCY_LOCALES: Record<string, string> = {
  AED: "ar-AE",
  AFN: "fa-AF",
  ALL: "sq-AL",
  AMD: "hy-AM",
  ANG: "nl-CW",
  AOA: "pt-AO",
  ARS: "es-AR",
  AUD: "en-AU",
  AWG: "nl-AW",
  AZN: "az-AZ",
  BAM: "bs-BA",
  BBD: "en-BB",
  BDT: "bn-BD",
  BGN: "bg-BG",
  BHD: "ar-BH",
  BIF: "fr-BI",
  BMD: "en-BM",
  BND: "ms-BN",
  BOB: "es-BO",
  BRL: "pt-BR",
  BSD: "en-BS",
  BTN: "dz-BT",
  BWP: "en-BW",
  BYN: "be-BY",
  BZD: "en-BZ",
  CAD: "en-CA",
  CDF: "fr-CD",
  CHF: "de-CH",
  CLP: "es-CL",
  CNY: "zh-CN",
  COP: "es-CO",
  CRC: "es-CR",
  CUP: "es-CU",
  CVE: "pt-CV",
  CZK: "cs-CZ",
  DJF: "fr-DJ",
  DKK: "da-DK",
  DOP: "es-DO",
  DZD: "ar-DZ",
  EGP: "ar-EG",
  ERN: "ti-ER",
  ETB: "am-ET",
  EUR: "de-DE",
  FJD: "en-FJ",
  FKP: "en-FK",
  GBP: "en-GB",
  GEL: "ka-GE",
  GHS: "en-GH",
  GIP: "en-GI",
  GMD: "en-GM",
  GNF: "fr-GN",
  GTQ: "es-GT",
  GYD: "en-GY",
  HKD: "zh-HK",
  HNL: "es-HN",
  HTG: "fr-HT",
  HUF: "hu-HU",
  IDR: "id-ID",
  ILS: "he-IL",
  INR: "en-IN",
  IQD: "ar-IQ",
  IRR: "fa-IR",
  ISK: "is-IS",
  JMD: "en-JM",
  JOD: "ar-JO",
  JPY: "ja-JP",
  KES: "en-KE",
  KGS: "ky-KG",
  KHR: "km-KH",
  KMF: "ar-KM",
  KRW: "ko-KR",
  KWD: "ar-KW",
  KYD: "en-KY",
  KZT: "kk-KZ",
  LAK: "lo-LA",
  LBP: "ar-LB",
  LKR: "en-LK",
  LRD: "en-LR",
  LSL: "en-LS",
  LYD: "ar-LY",
  MAD: "ar-MA",
  MDL: "ro-MD",
  MGA: "fr-MG",
  MKD: "mk-MK",
  MMK: "my-MM",
  MNT: "mn-MN",
  MOP: "zh-MO",
  MRU: "ar-MR",
  MUR: "en-MU",
  MVR: "dv-MV",
  MWK: "en-MW",
  MXN: "es-MX",
  MYR: "ms-MY",
  MZN: "pt-MZ",
  NAD: "en-NA",
  NGN: "en-NG",
  NIO: "es-NI",
  NOK: "nb-NO",
  NPR: "ne-NP",
  NZD: "en-NZ",
  OMR: "ar-OM",
  PAB: "es-PA",
  PEN: "es-PE",
  PGK: "en-PG",
  PHP: "en-PH",
  PKR: "ur-PK",
  PLN: "pl-PL",
  PYG: "es-PY",
  QAR: "ar-QA",
  RON: "ro-RO",
  RSD: "sr-RS",
  RUB: "ru-RU",
  RWF: "rw-RW",
  SAR: "ar-SA",
  SBD: "en-SB",
  SCR: "en-SC",
  SDG: "ar-SD",
  SEK: "sv-SE",
  SGD: "en-SG",
  SHP: "en-SH",
  SLE: "en-SL",
  SOS: "so-SO",
  SRD: "nl-SR",
  SSP: "en-SS",
  STN: "pt-ST",
  SYP: "ar-SY",
  SZL: "en-SZ",
  THB: "th-TH",
  TJS: "tg-TJ",
  TMT: "tk-TM",
  TND: "ar-TN",
  TOP: "to-TO",
  TRY: "tr-TR",
  TTD: "en-TT",
  TWD: "zh-TW",
  TZS: "sw-TZ",
  UAH: "uk-UA",
  UGX: "en-UG",
  USD: "en-US",
  UYU: "es-UY",
  UZS: "uz-UZ",
  VES: "es-VE",
  VND: "vi-VN",
  VUV: "bi-VU",
  WST: "sm-WS",
  XAF: "fr-CM",
  XCD: "en-AG",
  XOF: "fr-SN",
  XPF: "fr-PF",
  YER: "ar-YE",
  ZAR: "en-ZA",
  ZMW: "en-ZM",
  ZWL: "en-ZW",
};

/** ISO 4217 currencies that use 0 minor units. */
const ZERO_DECIMAL = new Set([
  "BIF",
  "CLP",
  "DJF",
  "GNF",
  "ISK",
  "JPY",
  "KMF",
  "KRW",
  "PYG",
  "RWF",
  "UGX",
  "VND",
  "VUV",
  "XAF",
  "XOF",
  "XPF",
]);

/** ISO 4217 currencies that use 3 minor units. */
const THREE_DECIMAL = new Set([
  "BHD",
  "IQD",
  "JOD",
  "KWD",
  "LYD",
  "OMR",
  "TND",
]);

export function currencyFractionDigits(currency: string): number {
  const code = currency.toUpperCase();
  if (ZERO_DECIMAL.has(code)) return 0;
  if (THREE_DECIMAL.has(code)) return 3;
  return 2;
}

export function formatMoney(
  amount: number,
  currency = "USD",
  locale?: string
): string {
  const code = currency.toUpperCase();
  const resolvedLocale = locale ?? CURRENCY_LOCALES[code] ?? "en-US";
  const digits = currencyFractionDigits(code);
  try {
    return new Intl.NumberFormat(resolvedLocale, {
      style: "currency",
      currency: code,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(amount);
  } catch {
    return `${Number(amount).toFixed(digits)} ${code}`;
  }
}

export function budgetStatus(spent: number, limit: number) {
  if (limit <= 0) return "none" as const;
  const ratio = spent / limit;
  if (ratio >= 1) return "over" as const;
  if (ratio >= 0.8) return "warn" as const;
  return "ok" as const;
}
