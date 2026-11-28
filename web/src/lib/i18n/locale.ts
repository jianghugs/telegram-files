import zhCN from "./locales/zh-CN.json";

export type Locale = "en" | "zh-CN";

let currentLocale: Locale = "en";

export function setCurrentLocale(l: Locale): void {
  currentLocale = l;
}

export function getLocale(): Locale {
  return currentLocale;
}

export function t(key: string, vars?: Record<string, string | number>): string {
  const dict = (currentLocale === "zh-CN" ? zhCN : {}) as Record<string, string>;
  let text = dict[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replaceAll(`{${k}}`, String(v));
    }
  }
  return text;
}
